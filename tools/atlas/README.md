# Адам анатомиясы атласы (m/at_*.js)
Дерек: BodyParts3D 4.0 (https://dbarchive.biosciencedbc.jp/data/bodyparts3d/LATEST/), © DBCLS, CC BY 4.0.
1. `isa_BP3D_4.0_obj_99.zip`, `partof_*` мәтін файлдарын жүктеп, `/home/claude/work/bp3d_dl/` ішіне ашу.
2. `pip install fast-simplification`; `python3 tools/atlas/run.py` → `m/at_skin|at_musc|at_vess|at_skel|at_org|at_nerv.js` және `sets.json`.
3. `sets.json` мазмұнын `m/manifest.js` ішіндегі `sets` ішіне қосу.
