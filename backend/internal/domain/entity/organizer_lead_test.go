package entity

import "testing"

func TestNewOrganizerLead(t *testing.T) {
	l, err := NewOrganizerLead(" Ana ", "ANA@EXAMPLE.COM", " Clube ", " 11999999999 ", " Quero vender ")
	if err != nil {
		t.Fatal(err)
	}
	if l.Email != "ana@example.com" || l.Name != "Ana" || l.Organization != "Clube" || l.Status != OrganizerLeadNew {
		t.Fatalf("unexpected normalization: %#v", l)
	}
}

func TestNewOrganizerLeadRejectsInvalidInput(t *testing.T) {
	for _, tc := range []struct{ name, email, org string }{{"", "a@example.com", "Org"}, {"A", "bad", "Org"}, {"A", "a@example.com", ""}} {
		if _, err := NewOrganizerLead(tc.name, tc.email, tc.org, "", ""); err == nil {
			t.Fatalf("expected validation error for %#v", tc)
		}
	}
}
