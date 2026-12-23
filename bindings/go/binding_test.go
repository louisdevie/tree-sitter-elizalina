package tree_sitter_elztm_test

import (
	"testing"

	tree_sitter "github.com/tree-sitter/go-tree-sitter"
	tree_sitter_elztm "louisdevie.fr/tree-sitter-elizalina/bindings/go"
)

func TestCanLoadGrammar(t *testing.T) {
	language := tree_sitter.NewLanguage(tree_sitter_elztm.Language())
	if language == nil {
		t.Errorf("Error loading elztm grammar")
	}
}
