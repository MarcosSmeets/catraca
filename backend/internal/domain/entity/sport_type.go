package entity

import "regexp"

// SportType is the slug stored on Event.Sport. Validity is enforced at the
// application boundary against the dynamic sports catalog (see CatalogHandler
// and AdminHandler.CreateEvent). The type itself only constrains shape.
type SportType string

var sportSlugRegex = regexp.MustCompile(`^[a-z0-9]+(?:-[a-z0-9]+)*$`)

// Legacy constants — kept so existing tests and any callers compile. New code
// should fetch sports from the catalog instead of referencing these.
const (
	SportFootball   SportType = "futebol"
	SportBasketball SportType = "basquete"
	SportVolleyball SportType = "volei"
	SportFutsal     SportType = "futsal"
	SportAthletics  SportType = "atletismo"
	SportMotorsport SportType = "automobilismo"
)

// IsValid reports whether the slug has the expected shape. The caller is
// responsible for verifying that the slug exists in the catalog.
func (s SportType) IsValid() bool {
	return sportSlugRegex.MatchString(string(s))
}

func (s SportType) String() string {
	return string(s)
}
