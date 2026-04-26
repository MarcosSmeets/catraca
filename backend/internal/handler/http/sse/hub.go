package sse

import (
	"encoding/json"
	"fmt"
	"net/http"
	"sync"

	"github.com/google/uuid"
)

// SeatUpdateEvent is the payload pushed to SSE clients when a seat status changes.
type SeatUpdateEvent struct {
	Type    string `json:"type"`
	SeatID  string `json:"seatId"`
	Status  string `json:"status"`
	EventID string `json:"eventId"`
}

// UserEvent is the payload for SSE messages targeted at a single user across
// devices (single-device session enforcement, future personal notifications).
type UserEvent struct {
	Type      string `json:"type"`
	SessionID string `json:"sessionId,omitempty"`
	Message   string `json:"message,omitempty"`
}

// Hub manages SSE client connections per event and per user.
type Hub struct {
	mu      sync.RWMutex
	clients map[uuid.UUID]map[chan SeatUpdateEvent]struct{}
	users   map[uuid.UUID]map[chan UserEvent]struct{}
}

func NewHub() *Hub {
	return &Hub{
		clients: make(map[uuid.UUID]map[chan SeatUpdateEvent]struct{}),
		users:   make(map[uuid.UUID]map[chan UserEvent]struct{}),
	}
}

// Subscribe registers a new SSE channel for the given eventID.
func (h *Hub) Subscribe(eventID uuid.UUID) chan SeatUpdateEvent {
	ch := make(chan SeatUpdateEvent, 16)
	h.mu.Lock()
	if h.clients[eventID] == nil {
		h.clients[eventID] = make(map[chan SeatUpdateEvent]struct{})
	}
	h.clients[eventID][ch] = struct{}{}
	h.mu.Unlock()
	return ch
}

// Unsubscribe removes and closes a client channel.
func (h *Hub) Unsubscribe(eventID uuid.UUID, ch chan SeatUpdateEvent) {
	h.mu.Lock()
	if chans, ok := h.clients[eventID]; ok {
		delete(chans, ch)
		if len(chans) == 0 {
			delete(h.clients, eventID)
		}
	}
	h.mu.Unlock()
	close(ch)
}

// Broadcast sends a seat update to all subscribers for the given eventID.
func (h *Hub) Broadcast(eventID uuid.UUID, evt SeatUpdateEvent) {
	h.mu.RLock()
	defer h.mu.RUnlock()
	for ch := range h.clients[eventID] {
		select {
		case ch <- evt:
		default:
			// drop if client is slow
		}
	}
}

// SubscribeUser registers a new SSE channel scoped to a single user.
func (h *Hub) SubscribeUser(userID uuid.UUID) chan UserEvent {
	ch := make(chan UserEvent, 8)
	h.mu.Lock()
	if h.users[userID] == nil {
		h.users[userID] = make(map[chan UserEvent]struct{})
	}
	h.users[userID][ch] = struct{}{}
	h.mu.Unlock()
	return ch
}

// UnsubscribeUser removes and closes a per-user channel.
func (h *Hub) UnsubscribeUser(userID uuid.UUID, ch chan UserEvent) {
	h.mu.Lock()
	if chans, ok := h.users[userID]; ok {
		delete(chans, ch)
		if len(chans) == 0 {
			delete(h.users, userID)
		}
	}
	h.mu.Unlock()
	close(ch)
}

// BroadcastUser delivers an event to every device the given user has open.
func (h *Hub) BroadcastUser(userID uuid.UUID, evt UserEvent) {
	h.mu.RLock()
	defer h.mu.RUnlock()
	for ch := range h.users[userID] {
		select {
		case ch <- evt:
		default:
			// drop if client is slow
		}
	}
}

// ServeUser streams UserEvents for the given user. Closes when ctx cancels.
func (h *Hub) ServeUser(w http.ResponseWriter, r *http.Request, userID uuid.UUID) {
	flusher, ok := w.(http.Flusher)
	if !ok {
		http.Error(w, "streaming not supported", http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "text/event-stream")
	w.Header().Set("Cache-Control", "no-cache")
	w.Header().Set("Connection", "keep-alive")
	w.Header().Set("X-Accel-Buffering", "no")

	ch := h.SubscribeUser(userID)
	defer h.UnsubscribeUser(userID, ch)

	fmt.Fprint(w, "data: {\"type\":\"connected\"}\n\n")
	flusher.Flush()

	for {
		select {
		case <-r.Context().Done():
			return
		case evt, ok := <-ch:
			if !ok {
				return
			}
			data, err := json.Marshal(evt)
			if err != nil {
				continue
			}
			fmt.Fprintf(w, "data: %s\n\n", data)
			flusher.Flush()
		}
	}
}

// ServeHTTP is the SSE handler for GET /events/{id}/seats/stream.
func (h *Hub) ServeHTTP(w http.ResponseWriter, r *http.Request, eventID uuid.UUID) {
	flusher, ok := w.(http.Flusher)
	if !ok {
		http.Error(w, "streaming not supported", http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "text/event-stream")
	w.Header().Set("Cache-Control", "no-cache")
	w.Header().Set("Connection", "keep-alive")
	w.Header().Set("X-Accel-Buffering", "no")

	ch := h.Subscribe(eventID)
	defer h.Unsubscribe(eventID, ch)

	// Send initial connected event
	fmt.Fprintf(w, "data: {\"type\":\"connected\",\"eventId\":\"%s\"}\n\n", eventID)
	flusher.Flush()

	for {
		select {
		case <-r.Context().Done():
			return
		case evt, ok := <-ch:
			if !ok {
				return
			}
			data, err := json.Marshal(evt)
			if err != nil {
				continue
			}
			fmt.Fprintf(w, "data: %s\n\n", data)
			flusher.Flush()
		}
	}
}
