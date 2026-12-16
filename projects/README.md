# Channel work — conflict-free layout

This fork tracks `doorlessai/explainer-video` upstream. To keep syncing painless,
**all channel work lives in paths upstream does not know about.**

| Path | Purpose | Upstream touches it? |
| --- | --- | --- |
| `projects/<episode>/` | One folder per episode, one `index.html` per segment | No |
| `templates/<style-id>/` | Channel-DNA styles, parameterised (config block at top) | No |
| `styles/`, `core/` | Upstream engine | **Yes — never edit in place** |

## The rule

Never edit `styles/<id>/demo/index.html`. Copy it out first. Style demos bake
brand-specific *vector art* into the scene code, not just strings — swapping the
data is not enough, and editing in place guarantees a merge conflict on every sync.

## Syncing

```bash
git fetch upstream
git checkout main && git merge --ff-only upstream/main   # always clean: main holds none of our work
git checkout studio && git merge main                    # only our core/ patches can conflict
```

`main` is a mirror of upstream — never commit to it. All work goes on `studio`.

## Channel DNA

| Role in every episode | Style |
| --- | --- |
| Chapter cards & statements | `swiss-kinetic` |
| Numbers & rankings | `kinetic-data-poster` |
| Two-value comparison | `polymatter-vector-econ` |
| People & mechanism | `infographics-flat-motion` |
| Maps & geography | `border-microcartography` |

Adding a sixth style costs ~half a day of one-time work. Add guests deliberately.
