# Skills de Copilot

Estas carpetas se descubren como skills de proyecto en VS Code. Los archivos
externos estan fijados a commits concretos y se incluyen sin ejecutar sus
scripts ni instaladores:

| Skill | Fuente | Version fijada | Licencia |
| --- | --- | --- | --- |
| `frontend-design` | [anthropics/skills](https://github.com/anthropics/skills/tree/c82f95bc9d46711013adb11f692bcd915f559ce0/skills/frontend-design) | `c82f95bc9d46711013adb11f692bcd915f559ce0` | Apache-2.0; licencia en la carpeta |
| `vercel-react-best-practices` | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills/tree/5a37a6329fbad3666c3207392a6a7c0110e92efb/skills/react-best-practices) | `5a37a6329fbad3666c3207392a6a7c0110e92efb` | MIT; aviso en la carpeta |
| `web-design-guidelines` | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills/tree/5a37a6329fbad3666c3207392a6a7c0110e92efb/skills/web-design-guidelines) | `5a37a6329fbad3666c3207392a6a7c0110e92efb` | MIT; avisos en la carpeta |
| `ecommerce-architecture` | Propia de este proyecto | En este repositorio | No se especifica una licencia en este repositorio |

`web-design-guidelines` incluye una copia local de sus reglas, fijada por el
propio proyecto de Vercel. No necesita descargar reglas durante las revisiones.
Para actualizar cualquier skill, revisa antes los cambios, licencias, recursos
y comandos, conserva los avisos y actualiza las referencias fijadas. No ejecutes
comandos de ejemplo ni instales paquetes automaticamente.

Las guias externas son orientativas: aplica primero la seguridad, las
instrucciones del proyecto y las necesidades reales de cada pantalla.
