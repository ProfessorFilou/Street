# Street

![Orangefarbenes Sportcoupé auf einer Bergstraße](vorschau.jpg)

Endlose Straße durch Berge, Wälder und an Seen vorbei. Drei Autos, fünf Wetter- und Lichtstimmungen, drei Jahreszeiten.

- **Spielen:** https://professorfilou.de/Street/

## Was drin steckt

- **Falke, Komet, Dachs:** eigene Fahrphysik mit Motorkennlinie, Gängen, Gewichtsverlagerung und Reifen, die bei jedem Tempo wegrutschen können
- **Auto Drive:** fährt in der rechten Spur, bremst vor Kurven, folgt mit Abstand und überholt nur, wenn Gegenverkehr und Strecke es zulassen, umfährt Unfälle und findet von neben der Straße zurück
- **Rennen:** 3 bis 20 km gegen bis zu sieben Autos mit derselben Fahrphysik, drei Stärken, Windschatten, Bestzeiten
- **Unfallschaden:** Beulen, Kratzer, Glasrisse, defekte Lampen, Motor und Lenkung. Lässt sich ausschalten
- **Straße:** schnell, sanft, normal oder kurvig. Verkehr mit Kombis, Transportern und Geländewagen

## Steuerung

| Taste | Funktion |
| --- | --- |
| WASD oder Pfeile | Fahren |
| Leertaste | Handbremse, zum Rutschen |
| V | Maus oder Tastatur lenkt |
| 1 oder F | Auto Drive |
| 2 / 3 | Auto Steer / Auto Gas |
| 4 | Fahrweise der Automatik: entspannt, normal, sportlich |
| I und K, + und − | Tempo der Automatik, 20 bis 500 km/h |
| Maus ziehen, Mausrad | Umsehen, Zoom |
| C / B / U | Kamera / Blick zurück / Anzeigen aus |
| R | Reparieren, zurück auf die Straße |
| M / Esc | Musik / Pause |

Gamepad und Touch gehen auch.

## Selbst bauen

`npm install`, dann `npm run build`. Das schreibt die komplette `index.html`.

## Quellen

- Komet: [Car Concept](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/CarConcept) von Eric Chadwick, Darmstadt Graphics Group, CC BY 4.0, angepasst. Der Innenraum von Falke und Dachs stammt auch daraus.
- Falke und Dachs: eigene Karosserien und Räder, ebenso Kombi und Transporter
- Bäume, Rinde, Boden: [EZ-Tree](https://github.com/dgreenheck/ez-tree), MIT
- 3D: [three.js](https://threejs.org), MIT. Schrift: Archivo, OFL
