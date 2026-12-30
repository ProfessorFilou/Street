# Street

![Sportwagen in einem Alpendorf](vorschau.jpg)

Endlose Straße durch Alpen, Küste, Wüste, Dörfer und Stadt. Freie Fahrt, Rennen, Verfolgungsjagd und Sprungpark mit sechs Autos. Deutsch und Englisch, km/h und mph.

- **Spielen:** https://professorfilou.de/Street/

## Was drin steckt

- **Falke, Komet, Dachs, Blitz, Donner, Ronin:** eigene Fahrphysik mit Motorkennlinie, Gängen, Gewichtsverlagerung und Reifen, die bei jedem Tempo wegrutschen können
- **Auto Drive:** fährt in der rechten Spur, bremst vor Kurven, folgt mit Abstand und überholt nur, wenn Gegenverkehr und Strecke es zulassen, umfährt Unfälle und findet von neben der Straße zurück
- **Verfolgungsjagd:** Auto Drive hat ein eigenes Flucht-Gehirn, das Verkehr, Streifen, Sperren und Rampen vorausplant. Flucht bis zur Grenze, mit jedem Level weiter. Streifen lassen sich rammen und überschlagen sich in Zeitlupe, Sperren mit Rampe, Nagelbänder, Hubschrauber, Radar, unterwegs Nitro, Reparatur und Elektroschock
- **Sprungpark:** Schanzen mit Turbo-Streifen und passender Landung, Busse, Halfpipes, Feuerringe, Kistenstapel, ein Sprung nach dem anderen bis 180 m weit. Salti, Fassrollen und Drehungen mit einem Tipp
- **Dörfer und Stadt:** Fachwerk, Chalets, Küstenorte, Westernstädte und Häuserzeilen mit Fenstern, Läden, Balkonen, Kirchen, Laternen und geparkten Autos
- **Kuppen:** In den Bergen und in der Wüste hebt das Auto ab etwa 100 km/h ab
- **Rennen:** 3 bis 20 km gegen bis zu sieben Autos mit derselben Fahrphysik, drei Stärken, Windschatten, Bestzeiten
- **Orte zum Umfahren:** Laternen kippen um, Parkbänke fliegen weg, dazu gibt es kleine Schäden am Auto
- **Unfallschaden:** Verformtes Blech, Kratzer, Glas, abfallende Teile und Räder, Funken, Feuer, Motor und Lenkung. Drei Stufen: aus, normal, realistisch
- **Werkstatt:** Lack, Folien, Felgen, Flügel, Breitbau, Unterbodenlicht, Innenraum, Kennzeichen, Motor, Reifen, Bremsen, Gewicht, Getriebe
- **Replay:** die letzten 100 Sekunden mit Kinokamera und Zeitlupe, als Video speicherbar
- **Dörfer:** sechs Arten je Karte, von der Fachwerkstadt mit Stadttor bis zum Bauernweiler. Jeder Besuch beginnt auf einer neuen Strecke
- **Grafik:** Ultra bis Sparsam. iPad und iPhone starten auf Mittel, Android sparsam, die Auflösung passt sich an
- **Straße:** schnell, sanft, normal oder kurvig. Verkehr mit Kombis, Transportern und Geländewagen

## Steuerung

| Taste | Funktion |
| --- | --- |
| WASD oder Pfeile | Fahren |
| Leertaste | Handbremse, zum Rutschen |
| Shift | Nitro |
| In der Luft | W oder S tippen: Salto. A oder D: Rolle. Mit Leertaste: Drehung. Ein Tipp ist eine ganze Umdrehung, halten dreht weiter. Am Handy eigene Knöpfe oder wischen |
| V | Maus oder Tastatur lenkt |
| 1 oder F | Auto Drive |
| 2 / 3 | Auto Steer / Auto Gas |
| 4 | Fahrweise der Automatik: entspannt, normal, sportlich |
| I und K, + und − | Tempo der Automatik, 20 bis 500 km/h |
| Maus ziehen, Mausrad | Umsehen, Zoom |
| C / B / U | Kamera / Blick zurück / Anzeigen aus |
| R | Reparieren, zurück auf die Straße |
| T | Replay |
| M / Esc | Musik / Pause |

Gamepad und Touch gehen auch.

## Selbst bauen

`npm install`, dann `npm run build`. Das schreibt die komplette `index.html`.

## Quellen

- Räder: aus [Car Concept](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/CarConcept) von Eric Chadwick, Darmstadt Graphics Group, CC BY 4.0, angepasst. 
- Alle Autos und ihre Innenräume, Palmen, Kakteen und Häuser: eigene Entwürfe
- Bäume, Rinde, Boden: [EZ-Tree](https://github.com/dgreenheck/ez-tree), MIT
- 3D: [three.js](https://threejs.org), MIT. Schrift: Archivo, OFL

## Karriere

- Vier Reviere (Alpen, Küste, Wüste, Stadt) mit je zwei Gegnern und einem Boss: Föhn, Marea, Staub, Neon. Dazu Null, der überall auftauchen kann.
- Gegen Bosse geht es um das Auto. Wer verliert, gibt seins ab, das letzte Auto bleibt aber immer.
- Risiko-Kombo: schnell, quer, knapp vorbei. Das Geld zählt erst nach einem ruhigen Moment, ein Unfall löscht es.
- Taxi mit vier Fahrgästen, Blitzer mit echtem Foto, ab drei offenen Fotos kommt die Polizei.
- In der Stadt: Autohaus, Werkstatt, Bußgeldstelle, Imbiss, Lackiererei. Eigene Garage in drei Ausbaustufen.
- Der Spielstand liegt nur im Browser (localStorage), es gibt keinen Server.

Code: `src/karriere.js` (Ablauf), `src/leute.js` und `src/leutedaten.js` (Figuren), `src/heim.js` (Garagen).

## Grafik nach Tabwechsel
Mobilgeräte nehmen der Seite im Hintergrund die Grafik weg. Das Spiel rechnet Himmel, Umgebungslicht und ferne Bäume danach selbst neu und prüft, ob beides wirklich da ist. Die Bilder des Ladebildschirms liegen in `assets/lade` und stammen aus dem Spielauto.

## Lenkrad und Sprungplanung
- **Lenkrad:** am Handy und Tablet unter Einstellungen > Lenken wählbar. Der Finger dreht es um die Mitte, losgelassen läuft es zurück, bei Auto Drive dreht es mit.
- **Flucht:** Auto Drive rechnet vor jeder Rampe Tempo, Winkel und Landung durch und holt Reparaturen umso dringender, je größer der Schaden ist.

## Street Online
Konto (E-Mail, Google), Fahrername als Kennzeichen, Strecke des Tages mit Geist, Ranglisten, Profil und Karriere in der Cloud (`src/online.js`). Zusammen fahren: Räume mit Code für bis zu 6 Autos, frei oder als Rennen (`src/live.js`, Realtime Database). Admin-Bereich mit Statistik, Spielern, Auszeiten, Sperren, Ereignissen und Schaltern fürs ganze Spiel (`src/admin.js`). Feedback geht über Formspree (`src/feedback.js`).

Eigene Strecken (`src/strecke.js`): Straße malen, Schanzen setzen, Code oder Link teilen, Bestzeiten und Geister je Strecke, auch live mit Freunden. Crews (`src/crew.js`): Kürzel, Logo auf dem Auto, Einladung, gemeinsame Punkte und Wochenrangliste.

Der Zugriff wird allein über die Regeln geregelt: `werkzeug/firestore.rules` für Firestore, `werkzeug/live.rules.json` für die Realtime Database. In beiden die Admin-Mail eintragen und in der Firebase-Konsole veröffentlichen.

## Lizenz
© 2026 ProfessorFilou. Alle Rechte vorbehalten, siehe [LICENSE](LICENSE). Fremde Bestandteile behalten ihre eigene Lizenz.

Auf fremden Seiten zeigt das Spiel einen Hinweis mit Link zum Original (`src/schutz.js`). Eine Partnerseite erlauben: `node werkzeug/adresse.mjs beispiel.de`, die Zahl in die Liste `OK` eintragen und neu bauen.

## Dein Stil und Tagessieger

Wer auf der Strecke des Tages vorn liegt, holt sich am nächsten Tag seinen Preis ab: 25.000, 10.000 oder 5.000 Euro für die Karriere. Icons, Farben, Kennzeichen und Effekte im Profil werden durch Fahren freigeschaltet. Auf Wunsch übernimmt das Auto Farbe, Kennzeichen und Unterbodenlicht.
