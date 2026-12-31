# Duet practice

Read `docs/BUILDING.md` before changing anything: it has the workflow, the code map, the decisions to keep and the open list. For anything about listening to the student, read `docs/LISTENING.md` too.

- Edit `player/template.html`, never `dist/index.html` (it is generated).
- Build: `python3 tools/build_player.py scores/kozeluh-sonata-1 dist/index.html`
- Test: `tests/run.sh`, then look at real screenshots.
- Upload when the user wants a change live: `tools/deploy.sh "What changed"`, and confirm that it reports `live:`.
- The player shows only "Primo" and "Secondo", no names of people. The repository is public: no photos of the printed score, no email addresses, no recordings of anyone playing.
- The user is a music teacher: explain results in plain words and keep turnaround quick.
