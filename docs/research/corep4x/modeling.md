# Core P4X · C157 assembly

The [official dimension drawing](https://m5stack-doc.oss-cn-shenzhen.aliyuncs.com/1302/C157-CoreP4X_model_size.pdf)
gives a 54 × 54 × 23.5 mm shell and 44.5 × 44 mm spacing for the four M3
mounts. The [official rear photo](https://m5stack-doc.oss-cn-shenzhen.aliyuncs.com/1302/C157_CoreP4X_main_pictures_08.jpg)
shows a recessed PCB, with brass mounting inserts at the corners, M5-Bus on
the left, and Ethernet and USB-A shields along the bottom. The closed retail
box in gallery 03 is packaging. Gallery 04 shows the back of that packaging.

The [MIT-licensed STL](https://github.com/m5stack/M5_Hardware/blob/99e69e112c7a01adad03a2b63edadb4ef439b10d/Products/C157_CoreP4X/Structures/CoreP4X.stl)
contains an assembled perimeter and three exploded views. The CAD coordinate
axes already match the model axes, with +Z facing the screen. Aligning the
54 mm X/Y bounds to component 0 requires only the following Y translations.

| Component | Geometry | Triangles | Size (mm) | Translation (mm) |
| --- | --- | ---: | --- | --- |
| 0 | Assembled enclosure | 10,806 | 54 × 54 × 23.5 | (0, 0, 0) |
| 1 | Middle port frame and bosses | 5,674 | 54 × 54 × 15.1 | (0, +193.992496, 0) |
| 2 | Rear perimeter with open PCB bay | 3,392 | 54 × 54 × 12.901235 | (0, +93.207376, 0) |
| 3 | Front display bezel | 1,740 | 54 × 54 × 5.15 | (0, +292.511425, 0) |

At 0.01 mm coordinate quantization, the translated triangle vertex sets of
components 1–3 partition all 10,806 assembled faces without overlap. The
renderer uses component 0 vertices and normals, centered by the common
origin in [cad-map.json](../../../src/devices/corep4x/cad-map.json).
Component 2 reaches model Z = −11.75 mm. Component 3 retains Z = +6.60
to +11.75 mm. Moving it to the back would duplicate an existing piece
in the wrong location and leave the bay open.

The exposed PCB surface is a 50.8 × 51.0 × 1.2 mm visual reconstruction
recessed 5.4 mm from the rear lip. Its outline and component placement
follow gallery 05, 06 and 08. The four M3 inserts use the drawing's spacing
and retain modeled bores. The dark PCB, Stamp-P4X module, M5-Bus, shields,
sockets and major component packages provide physical surfaces behind the
opening. The two Stamp-P4X sockets follow the rear-facing positions and
orientations in gallery 08, scaled using the four mount centers. The larger
Wi-Fi SDIO socket lies vertically next to the top USB-C shield. The MIPI CSI
socket lies horizontally below the ESP32-P4 package. Their approximate
housing footprints are 2.5 × 6.5 mm and 5.7 × 2.5 mm, respectively. The
recesses, contact rows and end brackets are visual reconstructions from the
photo and the connector identification in the [C157 specifications](https://docs.m5stack.com/en/core/CoreP4X#specifications).
Gallery 09–12 guided the side label redraws and connector depth
approximations. The PNGs are original partial redraws of legible markings and
can be disabled with `artwork: false`. The model omits minor passives,
exact traces and pin geometry, tiny print, certification icons, and the optional
Wi-Fi expansion and battery. Glass and connector inserts are simplified.
The reconstruction carries no mechanical fit or hardware validation claim.

The model library defaults to a visual momentary power actuator that emits
input intent. Consumers can set `interactivePower: false` to retain the molded
cap as fixed geometry without a pointer or keyboard action.
