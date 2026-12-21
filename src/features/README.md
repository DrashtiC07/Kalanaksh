# Optional features

Set individual flags to false in extras.ts to hide an experiment. Restart Vite if it is already running. This leaves existing letter links readable. These switches control the UI, not physical deletion of modules.

| Folder | Integration points |
| --- | --- |
| stamps | Standalone stamp collection on Post |
| language | Footer language switch, navigation, page introductions and selected editor controls |

Before deleting a folder, remove its imports and integration points. Keep the optional stamp field readable for previously shared links. Run the root tests and website build after removal.
