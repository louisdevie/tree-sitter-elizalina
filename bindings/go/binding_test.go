package tree_sitter_elzmessages_test

import (
	"testing"

	tree_sitter "github.com/tree-sitter/go-tree-sitter"
	tree_sitter_elzmessages "louisdevie.fr/elizalina/tree-sitter/bindings/go"
)

func TestCanLoadGrammar(t *testing.T) {
	language := tree_sitter.NewLanguage(tree_sitter_elzmessages.Language())
	if language == nil {
		t.Errorf("Error loading Elz messages grammar")
	}
}
