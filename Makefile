# Fast workstation lint: layout, citation shape, identifier tags and the LQL field vet.
.PHONY: precommit
precommit:
	node scripts/lint-src-layout.mjs
	node scripts/lint-identifier-tags.mjs
