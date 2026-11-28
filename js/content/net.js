// =============================================================================
// js/content/net.js — Lerninhalte „Netzwerk & Glasfaser“ (Agent C1)
// Format: docs/DEV_GUIDE.md §9. Markup in body: Absatz = Leerzeile, **fett**,
// Zeilen mit "- " = Aufzählung, "## " = Zwischenüberschrift. Kein HTML.
// Fiktiver Standort „Gebäude A“ (128 × 72 m), alle Carrier generisch (Carrier 1–4).
// =============================================================================

/** Entfernt die Quelltext-Einrückung nach Zeilenumbrüchen und trimmt den Text. */
const clean = (s) => String(s).replace(/\r/g, '').replace(/\n[ \t]+/g, '\n').trim();
/** Zweisprachiger Text { de, en } */
const L = (de, en) => ({ de: clean(de), en: clean(en) });

// -----------------------------------------------------------------------------
// Hotspots
// -----------------------------------------------------------------------------
const hotspots = {
  // ===================================================================== Außen
  'site.manholeW': {
    title: L(`Kabelschacht West – Trasse 1`, `Fiber Manhole West – Route 1`),
    subtitle: L(
      `Hier kommt die erste Glasfasertrasse der Netzbetreiber unter der Erde an.`,
      `This is where the carriers' first fiber route arrives underground.`),
    body: L(
      `Unter dem offenen Deckel siehst du einen **Kabelschacht** (engl. manhole): eine begehbare Betonkammer im Boden, rund 8 m vor der Westfassade. Hier endet **Trasse 1**. Über sie bringen Netzbetreiber, die **Carrier** (z. B. Carrier 1 und 2), ihre Glasfaserkabel aus dem öffentlichen Netz auf das Gelände.

      Was du im Schacht findest:

      - **Kabelreserve**: Die Kabel liegen in großen Schlaufen an der Wand, oft 20–50 m pro Kabel. Muss ein Kabel nach einem Schaden neu verbunden werden, ist genug Länge da.
      - **Spleißmuffen**: Wasserdichte Gehäuse (IP68) schützen die Verbindungsstellen zwischen Kabelabschnitten. Ein **Spleiß** ist eine dauerhaft verschweißte Verbindung zweier Glasfasern.
      - **Rohre**: In der Wand enden mehrere Schutzrohre. Ein Rohrblock führt weiter ins Gebäude zum Meet-Me-Room A.

      Kleinere Kammern, in die man nur hineingreift, heißen **Handloch** (handhole).

      **Sicherheit**: Ein Schacht gilt als enger Raum. Vor dem Einstieg wird die Luft gemessen (Sauerstoff, giftige und brennbare Gase), und eine zweite Person sichert oben. Der Deckel ist verschlossen und oft mit einem Alarmkontakt überwacht. Glasfaser ist **kritische Infrastruktur** – Sabotage an dieser Stelle könnte Tausende Dienste lahmlegen.`,
      `Under the open lid you can see a **manhole**: an underground concrete chamber that a person can enter, about 8 m in front of the west façade. **Route 1** ends here. Through it, network operators – the **carriers** (e.g. Carrier 1 and 2) – bring their fiber-optic cables from the public network onto the site.

      What you find in the manhole:

      - **Slack loops**: the cables are coiled in large loops along the wall, often 20–50 m per cable. If a cable has to be rejoined after damage, there is enough length.
      - **Splice closures**: watertight housings (IP68) protect the joints between cable sections. A **splice** is a permanently welded joint between two glass fibers.
      - **Ducts**: several protective ducts end in the wall. A duct bank continues into the building to Meet-Me Room A.

      Smaller chambers that you only reach into with your arms are called **handholes**.

      **Safety**: a manhole counts as a confined space. Before anyone climbs in, the air is measured (oxygen, toxic and flammable gases), and a second person stands guard at the top. The lid is locked and often monitored by an alarm contact. Fiber is **critical infrastructure** – sabotage at this point could bring down thousands of services.`),
    facts: {
      de: [
        ['Lage', 'ca. 8 m vor der Westfassade'],
        ['Führt zu', 'Meet-Me-Room A (Westwand)'],
        ['Kabelreserve', 'typ. 20–50 m je Kabel'],
        ['Spleißmuffe', 'wasserdicht (IP68), wieder zu öffnen'],
        ['Einstieg', 'nur mit Gasmessung und Sicherungsposten'],
      ],
      en: [
        ['Location', 'approx. 8 m in front of the west façade'],
        ['Leads to', 'Meet-Me Room A (west wall)'],
        ['Slack loop', 'typically 20–50 m per cable'],
        ['Splice closure', 'watertight (IP68), re-enterable'],
        ['Entry', 'only with gas test and a safety watch'],
      ],
    },
    diagram: 'fiberPath',
    related: ['site.ducts', 'site.manholeS', 'mmr.entry', 'mmr.splice'],
  },

  'site.manholeS': {
    title: L(`Kabelschacht Süd – Trasse 2`, `Fiber Manhole South – Route 2`),
    subtitle: L(
      `Die zweite, völlig getrennte Glasfasertrasse – damit ein einziger Bagger nicht das ganze Rechenzentrum vom Netz nimmt.`,
      `The second, completely separate fiber route – so that a single excavator cannot cut the whole data center off the network.`),
    body: L(
      `Dieser Schacht gehört zu **Trasse 2**. Er liegt vor der Südfassade, gut 110 m vom Westschacht entfernt. Von hier laufen die Kabel in den **Meet-Me-Room B**. Über diese Trasse kommen andere Carrier (z. B. Carrier 3 und 4) als im Westen.

      Das Prinzip heißt **Trassendiversität** (route diversity): Zwei Wege dürfen keine gemeinsame Schwachstelle haben. Die häufigste Ursache für Glasfaserausfälle ist nämlich banal: Bauarbeiten. Ein Bagger durchtrennt ein Kabel – und alle Verbindungen darin sind weg.

      Damit ein einzelner Schaden nicht alles trifft, gilt:

      - getrennte Schächte, Rohre und Gebäudeeinführungen
      - zwei Meet-Me-Rooms in verschiedenen Brandabschnitten
      - verschiedene Carrier mit eigenen Wegen bis zu ihren Knoten in der Stadt
      - kein gemeinsamer Graben, keine gemeinsame Brücke

      Leitungen, die sich irgendwo ein Risiko teilen, fasst man zu einer **SRLG** (Shared Risk Link Group) zusammen. Planer prüfen das anhand der Trassenpläne der Carrier.

      Du kennst das Prinzip aus dem Netzwerkunterricht: **Redundanz** hilft nur, wenn die Wege wirklich unabhängig sind. Zwei Kabel im selben Rohr sind keine echte Redundanz – ein Bagger trifft beide.`,
      `This manhole belongs to **Route 2**. It lies in front of the south façade, a good 110 m away from the west manhole. From here the cables run into **Meet-Me Room B**. Different carriers (e.g. Carrier 3 and 4) arrive on this route than in the west.

      The principle is called **route diversity**: two paths must not share a weak point. The most common cause of fiber outages is surprisingly ordinary: construction work. An excavator cuts through a cable – and every connection inside it is gone.

      So that a single incident cannot hit everything, the rules are:

      - separate manholes, ducts and building entries
      - two meet-me rooms in different fire compartments
      - different carriers with their own paths to their nodes in the city
      - no shared trench, no shared bridge

      Links that share a risk somewhere are grouped into an **SRLG** (shared risk link group). Planners check this using the carriers' route maps.

      You know this principle from networking class: **redundancy** only helps if the paths are truly independent. Two cables in the same duct are not real redundancy – one excavator hits both.`),
    facts: {
      de: [
        ['Führt zu', 'Meet-Me-Room B (Südseite)'],
        ['Abstand zum Westschacht', 'gut 110 m'],
        ['Carrier', 'andere als auf Trasse 1, z. B. Carrier 3 und 4'],
        ['Ziel', 'keine gemeinsame Schwachstelle (SRLG)'],
        ['Häufigste Ausfallursache', 'Tiefbauarbeiten („Baggerschaden“)'],
      ],
      en: [
        ['Leads to', 'Meet-Me Room B (south side)'],
        ['Distance to west manhole', 'a good 110 m'],
        ['Carriers', 'different from Route 1, e.g. Carrier 3 and 4'],
        ['Goal', 'no shared weak point (SRLG)'],
        ['Most common cause of outages', 'excavation work (“backhoe fade”)'],
      ],
    },
    diagram: 'redundancy',
    related: ['site.manholeW', 'mmrB.overview', 'site.ducts', 'mmr.overview'],
  },

  'site.ducts': {
    title: L(`Rohrtrasse unter der Erde`, `Underground Duct Bank`),
    subtitle: L(
      `Im Röntgenblick siehst du, wie die Glasfaser in Schutzrohren vom Schacht ins Gebäude läuft.`,
      `In X-ray view you can see how the fiber runs in protective ducts from the manhole into the building.`),
    body: L(
      `Zwischen Schacht und Gebäude liegt ein **Rohrblock** (duct bank): mehrere Kunststoffrohre aus **HDPE** (Polyethylen hoher Dichte), meist 40–50 mm dick. Sie liegen etwa **0,8–1 m tief**, oft in Beton eingebettet. Rund 30 cm darüber liegt ein **Warnband** – wer gräbt, stößt zuerst darauf.

      In den großen Rohren stecken häufig **Mikrorohre** (microducts) mit 7–14 mm Durchmesser. Die Glasfaserkabel werden nicht mühsam eingezogen, sondern mit Druckluft **eingeblasen** (blown fiber): Das Kabel „schwimmt“ im Luftstrom und legt so am Stück einen bis mehrere Kilometer zurück.

      Ein Hyperscale-Rechenzentrum braucht enorm viele Fasern. Deshalb nutzt man **Hochfaserkabel** mit 864 bis 6.912 Fasern. Damit das in ein Rohr passt, sind die Fasern als flexible Bändchen gepackt (Rollable Ribbon): Ein Kabel mit 3.456 Fasern ist nur etwa 3 cm dick.

      Wichtig für die Planung:

      - **Leerrohre** als Reserve – später noch einmal zu graben ist teuer.
      - Jedes Rohr ist nummeriert und im Lageplan (GIS) dokumentiert.
      - Die Kabel haben einen **Nagerschutz**, z. B. aus Glasgarn.

      Merke: Eine einzelne Faser ist etwa so dünn wie ein Haar (125 µm). Erst die riesige Menge an Fasern macht die Kapazität aus.`,
      `Between the manhole and the building there is a **duct bank**: several plastic ducts made of **HDPE** (high-density polyethylene), usually 40–50 mm in diameter. They lie about **0.8–1 m deep**, often embedded in concrete. Around 30 cm above them lies a **warning tape** – anyone digging hits it first.

      The large ducts often contain **microducts** with a diameter of 7–14 mm. The fiber cables are not pulled in with effort but **blown in** with compressed air (blown fiber): the cable "floats" in the air stream and travels one to several kilometers in one go.

      A hyperscale data center needs an enormous number of fibers. That is why **high-fiber-count cables** with 864 to 6,912 fibers are used. To fit into a duct, the fibers are packed as flexible ribbons (rollable ribbon): a cable with 3,456 fibers is only about 3 cm thick.

      Important for planning:

      - **Spare ducts** as a reserve – digging again later is expensive.
      - Every duct is numbered and documented in the site map (GIS).
      - The cables have **rodent protection**, e.g. made of glass yarn.

      Remember: a single fiber is about as thin as a hair (125 µm). Only the huge number of fibers creates the capacity.`),
    facts: {
      de: [
        ['Verlegetiefe', 'ca. 0,8–1 m, Warnband ca. 30 cm darüber'],
        ['Rohre', 'HDPE 40–50 mm, darin Mikrorohre 7–14 mm'],
        ['Kabel', '864 bis 6.912 Fasern (Rollable Ribbon)'],
        ['Verlegung', 'Einblasen mit Druckluft, km-weise am Stück'],
        ['Faserdurchmesser', '125 µm (mit Beschichtung 250 µm)'],
      ],
      en: [
        ['Burial depth', 'approx. 0.8–1 m, warning tape approx. 30 cm above'],
        ['Ducts', 'HDPE 40–50 mm, inside them microducts 7–14 mm'],
        ['Cables', '864 to 6,912 fibers (rollable ribbon)'],
        ['Installation', 'blown in with compressed air, kilometers at a time'],
        ['Fiber diameter', '125 µm (250 µm with coating)'],
      ],
    },
    diagram: 'fiberPath',
    related: ['site.manholeW', 'mmr.entry', 'mmr.splice', 'site.manholeS'],
  },

  // ============================================================ Meet-Me-Room A
  'mmr.overview': {
    title: L(`Meet-Me-Room A (West)`, `Meet-Me Room A (West)`),
    subtitle: L(
      `Der neutrale Treffpunkt, an dem das Internet ins Rechenzentrum kommt.`,
      `The neutral meeting point where the internet enters the data center.`),
    body: L(
      `Du stehst im **Meet-Me-Room** (MMR), wörtlich „Treffpunkt-Raum“. Hier treffen sich die Netze der **Carrier** (Netzbetreiber, die Glasfaser und Datenverbindungen verkaufen) und das Netz des Rechenzentrums – physisch, Kabel an Kabel. In der Norm TIA-942 heißt dieser Bereich **Entrance Room** (Eingangsraum), in der EN 50173-5 externe Netzschnittstelle.

      Der Weg einer Faser durch diesen Raum:

      - **Einführung**: Die Kabel aus Trasse 1 steigen an der Westwand aus dem Boden.
      - **Spleißschrank**: Außenkabel werden auf Innenkabel gespleißt.
      - **ODF**: Jede Faser endet an einem nummerierten Port.
      - **Cross-Connect**: Ein Patchkabel verbindet Carrier und Betreiber.
      - **Carrier-Käfige**: Hier steht die Technik der Carrier.
      - **DWDM**: eigene Übertragungstechnik des Betreibers zu anderen Gebäuden.

      Der Raum ist **carrier-neutral**: Jeder Netzbetreiber darf sich anschließen. Mehr Wettbewerb bedeutet bessere Preise und mehr Ausfallsicherheit.

      Es gibt einen zweiten MMR (B) an der Südseite des Gebäudes. Fällt hier alles aus – Brand, Wasser, Baggerschaden –, läuft der Verkehr über MMR B weiter. Im OSI-Modell bist du hier ganz unten: **Schicht 1**, die Bitübertragungsschicht. Es geht um Licht, Fasern und Stecker.`,
      `You are standing in the **meet-me room** (MMR). Here the networks of the **carriers** (network operators who sell fiber and data connections) meet the data center's own network – physically, cable to cable. The TIA-942 standard calls this area the **entrance room**; EN 50173-5 calls it the external network interface.

      The path of a fiber through this room:

      - **Entry**: the cables from Route 1 rise out of the floor at the west wall.
      - **Splice cabinet**: outdoor cables are spliced onto indoor cables.
      - **ODF**: every fiber ends at a numbered port.
      - **Cross-connect**: a patch cord links carrier and operator.
      - **Carrier cages**: this is where the carriers' equipment stands.
      - **DWDM**: the operator's own transmission system to other buildings.

      The room is **carrier-neutral**: any network operator may connect. More competition means better prices and higher resilience.

      There is a second MMR (B) on the south side of the building. If everything fails here – fire, water, an excavator – traffic continues through MMR B. In the OSI model you are at the very bottom here: **layer 1**, the physical layer. It is all about light, fibers and connectors.`),
    facts: {
      de: [
        ['Fläche', '14 × 15 m = 210 m²'],
        ['Funktion', 'Übergabe Carrier ↔ Rechenzentrum'],
        ['Norm-Begriff', 'Entrance Room (TIA-942)'],
        ['OSI-Schicht', '1 (Bitübertragung)'],
        ['Redundanz', 'zweiter MMR (B) an der Südseite'],
      ],
      en: [
        ['Area', '14 × 15 m = 210 m²'],
        ['Function', 'handover carrier ↔ data center'],
        ['Standard term', 'entrance room (TIA-942)'],
        ['OSI layer', '1 (physical)'],
        ['Redundancy', 'second MMR (B) on the south side'],
      ],
    },
    diagram: 'fiberPath',
    related: ['mmr.entry', 'mmr.splice', 'mmr.odf', 'mmr.xcon', 'mmrB.overview'],
  },

  'mmr.entry': {
    title: L(`Gebäudeeinführung der Glasfaser`, `Fiber Building Entry`),
    subtitle: L(
      `Hier kommen die Außenkabel gas- und wasserdicht durch den Boden ins Gebäude.`,
      `Here the outdoor cables enter the building through the floor, sealed against gas and water.`),
    body: L(
      `An der Westwand steigen die Kabel aus Trasse 1 aus dem Boden. Darunter liegt der Einführungsbereich (engl. cable vault), in dem die Rohre aus dem Erdreich enden.

      Jede Durchführung ist **gas- und wasserdicht** abgedichtet – mit Dichteinsätzen, die jedes Kabel eng umschließen. Warum so streng?

      - **Wasser** würde sonst wie durch einen Strohhalm durch die Rohre ins Gebäude laufen.
      - **Gas**, z. B. aus einer undichten Leitung im Erdreich, könnte sich im Raum sammeln – Explosionsgefahr.
      - **Brandschutz**: Wo Kabel Wände oder Decken zwischen Brandabschnitten durchqueren, verschließt eine **Brandabschottung** die Öffnung.

      Glasfaser ist empfindlich gegen Knicke. Deshalb gilt ein **Mindestbiegeradius**: im verlegten Zustand etwa das 10-Fache, beim Einziehen das 20-Fache des Kabeldurchmessers. Bei einem 30-mm-Kabel sind das 30 cm bzw. 60 cm. Wird der Radius unterschritten, steigt die **Dämpfung** (der Signalverlust), oder die Faser bricht.

      Jedes Kabel trägt direkt an der Einführung ein **Kabelschild**: Carrier, Trasse, Faseranzahl, Kabelnummer. Dieselbe Bezeichnung findest du am Spleißschrank und am ODF wieder. Ohne saubere **Beschriftung** findet nachts um drei niemand den richtigen Strang.`,
      `At the west wall the cables from Route 1 rise out of the floor. Below lies the entry area (cable vault), where the ducts from the ground end.

      Every penetration is sealed **gas-tight and watertight** – with sealing inserts that close tightly around each cable. Why so strict?

      - **Water** would otherwise run through the ducts into the building like through a drinking straw.
      - **Gas**, e.g. from a leaking pipe in the ground, could collect in the room – risk of explosion.
      - **Fire protection**: where cables cross walls or ceilings between fire compartments, a **firestop** seals the opening.

      Fiber is sensitive to kinks. That is why there is a **minimum bend radius**: about 10 times the cable diameter once installed, and 20 times while pulling it in. For a 30 mm cable that means 30 cm or 60 cm. If the radius is too small, the **attenuation** (signal loss) increases, or the fiber breaks.

      Right at the entry every cable carries a **cable tag**: carrier, route, fiber count, cable number. You will find the same name again at the splice cabinet and at the ODF. Without clean **labeling**, nobody finds the right cable at three in the morning.`),
    facts: {
      de: [
        ['Abdichtung', 'gas- und druckwasserdicht'],
        ['Biegeradius verlegt', '≥ 10 × Kabeldurchmesser'],
        ['Biegeradius beim Einziehen', '≥ 20 × Kabeldurchmesser'],
        ['Kennzeichnung', 'Carrier, Trasse, Faseranzahl, Kabel-Nr.'],
        ['Brandschutz', 'Abschottung an Brandabschnittsgrenzen'],
      ],
      en: [
        ['Sealing', 'gas-tight and pressure-watertight'],
        ['Bend radius installed', '≥ 10 × cable diameter'],
        ['Bend radius while pulling', '≥ 20 × cable diameter'],
        ['Labeling', 'carrier, route, fiber count, cable no.'],
        ['Fire protection', 'firestops at fire compartment boundaries'],
      ],
    },
    diagram: 'fiberPath',
    related: ['site.ducts', 'mmr.splice', 'mmr.overview', 'site.manholeW'],
  },

  'mmr.splice': {
    title: L(`Spleißschrank`, `Splice Cabinet`),
    subtitle: L(
      `Hier werden die Fasern der Außenkabel einzeln mit Innenkabeln verschweißt.`,
      `Here the fibers of the outdoor cables are welded one by one to indoor cables.`),
    body: L(
      `Außenkabel sind für die Erde gebaut: wasserdicht und robust, aber **nicht brandsicher**. Im Gebäude dürfen sie deshalb nur ein kurzes Stück laufen. Kurz nach der Einführung werden sie im **Spleißschrank** auf **Innenkabel** umgesetzt. Diese sind halogenfrei und schwer entflammbar (Brandklasse nach EU-Bauproduktenverordnung, CPR).

      Die Verbindung entsteht durch **Fusionsspleißen**: Ein Spleißgerät richtet zwei Faserenden unter dem Mikroskop exakt aus und verschweißt sie mit einem Lichtbogen. Die **Dämpfung** (Signalverlust) beträgt typisch nur **0,02–0,05 dB** pro Spleiß.

      So ist ein Spleißschrank organisiert:

      - **Spleißkassetten** nehmen typisch 12–24 Spleiße auf, sauber aufgewickelt.
      - Bei Bändchenkabeln verschweißt man 12 Fasern auf einmal (**Bändchenspleiß**).
      - Ein Kabel mit 3.456 Fasern enthält 288 Bändchen. Selbst so dauert das viele Stunden – Faser für Faser wären es Wochen.
      - Danach wird jede Faser mit einem **OTDR** gemessen. Das Gerät schickt Lichtpulse in die Faser und zeigt jeden Spleiß und jeden Fehler mit seiner Entfernung an.

      Zum Vergleich: Singlemode-Faser verliert im Kabel nur etwa 0,2–0,4 dB pro Kilometer. Ein verschmutzter Stecker kann mehr kosten als ein ganzer Kilometer Kabel.`,
      `Outdoor cables are built for the ground: watertight and robust, but **not fire-safe**. That is why they may only run a short distance inside a building. Shortly after the entry they are transferred to **indoor cables** in the **splice cabinet**. Indoor cables are halogen-free and flame-retardant (fire class according to the EU Construction Products Regulation, CPR).

      The joint is made by **fusion splicing**: a splicer aligns two fiber ends exactly under a microscope and welds them together with an electric arc. The **attenuation** (signal loss) is typically only **0.02–0.05 dB** per splice.

      This is how a splice cabinet is organized:

      - **Splice trays** typically hold 12–24 splices each, neatly coiled.
      - With ribbon cables, 12 fibers are welded at once (**mass fusion splicing**).
      - A cable with 3,456 fibers contains 288 ribbons. Even this way it takes many hours – fiber by fiber it would take weeks.
      - Afterwards every fiber is measured with an **OTDR**. The device sends light pulses into the fiber and shows every splice and every fault with its distance.

      For comparison: single-mode fiber in a cable loses only about 0.2–0.4 dB per kilometer. A dirty connector can cost more than a whole kilometer of cable.`),
    facts: {
      de: [
        ['Verfahren', 'Fusionsspleißen (Lichtbogen)'],
        ['Dämpfung pro Spleiß', 'typ. 0,02–0,05 dB'],
        ['Bändchenspleiß', '12 Fasern in einem Arbeitsgang'],
        ['Kabelgrößen', 'z. B. 1.728 oder 3.456 Fasern'],
        ['Abnahme', 'OTDR-Messung jeder Faser'],
      ],
      en: [
        ['Method', 'fusion splicing (electric arc)'],
        ['Loss per splice', 'typically 0.02–0.05 dB'],
        ['Ribbon splice', '12 fibers in one step'],
        ['Cable sizes', 'e.g. 1,728 or 3,456 fibers'],
        ['Acceptance test', 'OTDR measurement of every fiber'],
      ],
    },
    diagram: 'fiberPath',
    related: ['mmr.entry', 'mmr.odf', 'site.ducts', 'mmr.optics'],
  },

  'mmr.odf': {
    title: L(`ODF – optischer Verteiler`, `ODF – Optical Distribution Frame`),
    subtitle: L(
      `Hier endet jede Faser an einem eindeutig nummerierten Port.`,
      `Here every fiber ends at a uniquely numbered port.`),
    body: L(
      `Das **ODF** (Optical Distribution Frame, optischer Verteiler) ist das Ordnungssystem für Tausende Fasern. Die gespleißten Innenkabel enden hier in **Patchfeldern**. Jede Faser bekommt einen festen Platz, z. B. „ODF A-03 / Feld 12 / Port 07“.

      An der Vorderseite siehst du **Kupplungen** (Adapter) für Steckverbinder:

      - **LC**: kleiner Stecker für eine Faser. Als **LC-Duplex** gibt es ihn paarweise – eine Faser zum Senden (Tx), eine zum Empfangen (Rx).
      - **MPO**: ein Stecker für 12, 16 oder 24 Fasern auf einmal. Er spart viel Platz bei hohen Faserzahlen.

      Warum der Aufwand? Das ODF trennt die feste Verkabelung (Kabel, Spleiße) von den beweglichen Teilen (Patchkabel). Änderungen passieren nur vorne mit kurzen Patchkabeln. Die teuren Kabel dahinter fasst niemand an.

      Zwei goldene Regeln für die Praxis:

      - **Erst prüfen und reinigen, dann stecken.** Ein Staubkorn auf dem Faserkern (9 µm) blockiert das Licht. Schmutz ist die häufigste Fehlerursache.
      - **Nie in eine Faser schauen.** Das Laserlicht (meist 1.310 oder 1.550 nm) ist unsichtbar und kann die Netzhaut schädigen.

      Jeder Port ist im **DCIM** (Software zur Verwaltung des Rechenzentrums) mit Ziel, Carrier und Messwerten dokumentiert.`,
      `The **ODF** (optical distribution frame) is the filing system for thousands of fibers. The spliced indoor cables end here in **patch panels**. Every fiber gets a fixed place, e.g. "ODF A-03 / panel 12 / port 07".

      On the front you see **adapters** for connectors:

      - **LC**: a small connector for one fiber. As **LC duplex** it comes in pairs – one fiber for transmitting (Tx), one for receiving (Rx).
      - **MPO**: one connector for 12, 16 or 24 fibers at once. It saves a lot of space when fiber counts are high.

      Why all this effort? The ODF separates the fixed cabling (cables, splices) from the moving parts (patch cords). Changes only happen at the front with short patch cords. Nobody touches the expensive cables behind.

      Two golden rules for practice:

      - **Inspect and clean first, then plug in.** A speck of dust on the fiber core (9 µm) blocks the light. Dirt is the most common cause of faults.
      - **Never look into a fiber.** The laser light (usually 1,310 or 1,550 nm) is invisible and can damage your retina.

      Every port is documented in the **DCIM** (software for managing the data center) with its destination, carrier and measured values.`),
    facts: {
      de: [
        ['Steckverbinder', 'LC-Duplex, MPO-12/16/24'],
        ['Kapazität', 'mehrere Tausend Fasern pro Gestell'],
        ['Adressierung', 'Gestell / Feld / Port'],
        ['Wellenlängen', '1.310 nm und 1.550 nm (Singlemode)'],
        ['Häufigste Fehlerursache', 'verschmutzte Stecker'],
      ],
      en: [
        ['Connectors', 'LC duplex, MPO-12/16/24'],
        ['Capacity', 'several thousand fibers per frame'],
        ['Addressing', 'frame / panel / port'],
        ['Wavelengths', '1,310 nm and 1,550 nm (single-mode)'],
        ['Most common fault', 'dirty connectors'],
      ],
    },
    diagram: 'fiberPath',
    related: ['mmr.splice', 'mmr.xcon', 'mmr.optics', 'core.cabling'],
  },

  'mmr.xcon': {
    title: L(`Cross-Connect-Bereich`, `Cross-Connect Area`),
    subtitle: L(
      `Ein einziges Patchkabel verbindet hier einen Carrier mit dem Netz des Rechenzentrums.`,
      `A single patch cord here connects a carrier to the data center's network.`),
    body: L(
      `Ein **Cross-Connect** ist eine bestellte, dokumentierte Patchverbindung zwischen zwei Parteien im MMR – meist zwischen einem Carrier und dem Betreiber des Rechenzentrums. Technisch ist es nur ein Glasfaser-Patchkabel von Port zu Port. Organisatorisch steckt ein klarer Ablauf dahinter:

      - **LOA/CFA**: Der Carrier stellt ein Schreiben aus (Letter of Authorization / Connecting Facility Assignment). Darin steht genau, an welchem Gestell und Port seine Leitung endet.
      - **Auftrag**: Der Betreiber bestellt den Cross-Connect mit diesem Dokument.
      - **Patchen**: Ein Techniker steckt das Kabel zwischen den beiden Patchfeldern („A-Seite“ und „Z-Seite“).
      - **Messen**: Er prüft die Dämpfung bzw. den Lichtpegel in dBm. Der Wert muss im Leistungsbudget der Transceiver liegen.
      - **Dokumentieren**: Beide Enden werden beschriftet, die Verbindung kommt ins DCIM.

      Danach geht der Link „up“, und der Edge-Router kann z. B. eine BGP-Sitzung zum Carrier aufbauen.

      **Farbcodes** helfen beim Überblick: Gelbe Patchkabel bedeuten Singlemode. Farbige Etiketten oder Clips zeigen den Carrier oder die Dienstart. Wichtig ist Disziplin: Niemand steckt Kabel „mal eben“ um. Jede Änderung braucht ein Ticket – ein falscher Griff kann Tausende Kunden offline nehmen.`,
      `A **cross-connect** is an ordered, documented patch connection between two parties in the MMR – usually between a carrier and the data center operator. Technically it is just a fiber patch cord from port to port. Organizationally there is a clear process behind it:

      - **LOA/CFA**: the carrier issues a letter (Letter of Authorization / Connecting Facility Assignment). It states exactly at which frame and port its circuit ends.
      - **Order**: the operator orders the cross-connect with this document.
      - **Patching**: a technician plugs the cord between the two patch panels ("A side" and "Z side").
      - **Testing**: they check the loss or the optical power level in dBm. The value must be within the power budget of the transceivers.
      - **Documenting**: both ends are labeled, and the connection goes into the DCIM.

      Then the link comes "up", and the edge router can, for example, establish a BGP session with the carrier.

      **Color codes** help keep the overview: yellow patch cords mean single-mode. Colored labels or clips show the carrier or the type of service. Discipline matters: nobody re-plugs cables "just quickly". Every change needs a ticket – one wrong move can take thousands of customers offline.`),
    facts: {
      de: [
        ['Medium', 'Singlemode-Patchkabel (gelb), LC-Duplex'],
        ['Bestellung', 'mit LOA/CFA des Carriers'],
        ['Abnahme', 'Dämpfungs- bzw. Pegelmessung (dB/dBm)'],
        ['Bereitstellung', 'typ. wenige Tage'],
        ['Regel', 'keine Änderung ohne Ticket'],
      ],
      en: [
        ['Medium', 'single-mode patch cord (yellow), LC duplex'],
        ['Ordering', 'with the carrier’s LOA/CFA'],
        ['Acceptance', 'loss or power level test (dB/dBm)'],
        ['Lead time', 'typically a few days'],
        ['Rule', 'no change without a ticket'],
      ],
    },
    diagram: 'fiberPath',
    related: ['mmr.odf', 'mmr.carrier', 'core.edge', 'core.cabling'],
  },

  'mmr.carrier': {
    title: L(`Carrier-Käfig`, `Carrier Cage`),
    subtitle: L(
      `Hinter dem Gitter steht die Technik der Netzbetreiber – hier endet ihre Verantwortung.`,
      `Behind the mesh stands the carriers' equipment – this is where their responsibility ends.`),
    body: L(
      `Jeder **Carrier** hat im MMR einen eigenen, abgeschlossenen **Käfig** (cage) aus Gitterwänden. Darin stehen seine Racks mit seiner Technik: Router, optische Übertragungssysteme und Patchfelder. Der Carrier ist so mit eigener Infrastruktur „im Haus“ – man spricht von einem **PoP** (Point of Presence).

      Der wichtigste Begriff hier ist der **Übergabepunkt** (Demarkationspunkt, kurz Demarc). Das ist der Port, an dem die Verantwortung wechselt: Bis zu diesem Port ist der Carrier zuständig, dahinter der Betreiber des Rechenzentrums. Bei einer Störung beantwortet der Übergabepunkt die Frage: „Wessen Problem ist das?“

      Sicherheit im Käfig:

      - eigene Schlösser oder Kartenleser, Zutritt nur für Personal des Carriers
      - Videoüberwachung und Protokollierung jedes Zutritts
      - Techniker des Rechenzentrums fassen fremde Geräte nicht an

      Telekommunikationstechnik läuft oft mit **−48 V Gleichspannung**. Das stammt aus der Zeit der Telefonvermittlungen mit großen Batterien. Auch Carrier-Racks bekommen zwei getrennte Stromversorgungen (A und B).

      Im Rechenzentrum sind mehrere Carrier vertreten. So kann der Betreiber Leitungen und Internetzugang bei verschiedenen Anbietern einkaufen – und ist nie von einem einzigen abhängig.`,
      `Each **carrier** has its own locked **cage** made of mesh walls in the MMR. Inside are its racks with its own equipment: routers, optical transmission systems and patch panels. This way the carrier is "in the building" with its own infrastructure – this is called a **PoP** (point of presence).

      The most important term here is the **demarcation point** (demarc). It is the port where responsibility changes: up to this port the carrier is responsible, beyond it the data center operator. When there is a fault, the demarc answers the question: "Whose problem is it?"

      Security in the cage:

      - own locks or badge readers, access only for the carrier's staff
      - video surveillance and logging of every access
      - data center technicians do not touch other companies' devices

      Telecom equipment often runs on **−48 V DC**. This goes back to the days of telephone exchanges with large batteries. Carrier racks also get two separate power feeds (A and B).

      Several carriers are present in the data center. This allows the operator to buy circuits and internet access from different providers – and never depend on a single one.`),
    facts: {
      de: [
        ['Inhalt', 'Router, optische Übertragungstechnik, Patchfelder'],
        ['Übergabepunkt', 'definierter Port im Patchfeld (Demarc)'],
        ['Stromversorgung', 'A + B, oft −48 V DC'],
        ['Zutritt', 'nur Carrier-Personal, protokolliert'],
      ],
      en: [
        ['Contents', 'routers, optical transmission, patch panels'],
        ['Demarcation point', 'defined port on the patch panel (demarc)'],
        ['Power', 'A + B, often −48 V DC'],
        ['Access', 'carrier staff only, logged'],
      ],
    },
    diagram: 'fiberPath',
    related: ['mmr.xcon', 'mmr.overview', 'core.edge', 'mmrB.overview'],
  },

  'mmr.dwdm': {
    title: L(`DWDM – viele Farben auf einer Faser`, `DWDM – Many Colors on One Fiber`),
    subtitle: L(
      `Mit Wellenlängen-Multiplex verbindet der Betreiber seine Rechenzentren untereinander.`,
      `With wavelength-division multiplexing the operator interconnects its data centers.`),
    body: L(
      `Diese Racks gehören dem Betreiber selbst. Sie bilden ein **DWDM-System** (Dense Wavelength Division Multiplexing, dichtes Wellenlängen-Multiplex). Die Idee: Statt einer Lichtfarbe schickt man viele Farben gleichzeitig durch **ein Faserpaar**. Jede Farbe (Wellenlänge) ist ein eigener Kanal – wie Radiosender auf verschiedenen Frequenzen.

      So funktioniert es:

      - Ein **Multiplexer** fasst die Kanäle im Bereich um 1.550 nm (C-Band) zusammen, ein **Demultiplexer** trennt sie am anderen Ende wieder.
      - **Kohärente Optiken** modulieren Amplitude und Phase des Lichts. So überträgt ein Kanal 400 oder 800 Gbit/s, z. B. mit steckbaren 400ZR- oder 800ZR-Modulen.
      - Rechenbeispiel: 64 Kanäle × 400 Gbit/s = **25,6 Tbit/s** über ein einziges Faserpaar.
      - Auf langen Strecken frischen optische **Verstärker** (EDFA) das Licht etwa alle 80 km auf, ohne es in Strom umzuwandeln.

      Wofür? Für **DCI** (Data Center Interconnect): Gebäude A ist mit den anderen Gebäuden des Campus und mit Rechenzentren in weiteren **Verfügbarkeitszonen** (Availability Zones) verbunden. Daten werden dorthin gespiegelt.

      Licht braucht in der Faser rund **5 µs pro Kilometer**. Bei 50 km Abstand sind das 0,5 ms pro Richtung. Gegen Abhören werden die Strecken verschlüsselt, z. B. mit AES-256 im DWDM-System (Schicht 1) oder mit MACsec im Router (Schicht 2).`,
      `These racks belong to the operator itself. They form a **DWDM system** (dense wavelength division multiplexing). The idea: instead of one color of light, many colors are sent at the same time through **one fiber pair**. Each color (wavelength) is a separate channel – like radio stations on different frequencies.

      How it works:

      - A **multiplexer** combines the channels in the range around 1,550 nm (C-band); a **demultiplexer** separates them again at the other end.
      - **Coherent optics** modulate the amplitude and phase of the light. This way one channel carries 400 or 800 Gbit/s, e.g. with pluggable 400ZR or 800ZR modules.
      - An example: 64 channels × 400 Gbit/s = **25.6 Tbit/s** over a single fiber pair.
      - On long routes, optical **amplifiers** (EDFA) boost the light about every 80 km without converting it into electricity.

      What for? For **DCI** (data center interconnect): Building A is connected to the other buildings on the campus and to data centers in other **availability zones**. Data is mirrored there.

      Light needs about **5 µs per kilometer** in fiber. At a distance of 50 km that is 0.5 ms in each direction. To prevent eavesdropping the links are encrypted, e.g. with AES-256 in the DWDM system (layer 1) or with MACsec in the router (layer 2).`),
    facts: {
      de: [
        ['Prinzip', 'viele Wellenlängen auf einem Faserpaar'],
        ['Band', 'C-Band, ca. 1.530–1.565 nm'],
        ['Pro Kanal', '400–800 Gbit/s (kohärent, z. B. 400ZR/800ZR)'],
        ['Beispiel', '64 × 400 Gbit/s = 25,6 Tbit/s'],
        ['Laufzeit', 'ca. 5 µs pro km Faser'],
        ['Verschlüsselung', 'AES-256 (Schicht 1) oder MACsec'],
      ],
      en: [
        ['Principle', 'many wavelengths on one fiber pair'],
        ['Band', 'C-band, approx. 1,530–1,565 nm'],
        ['Per channel', '400–800 Gbit/s (coherent, e.g. 400ZR/800ZR)'],
        ['Example', '64 × 400 Gbit/s = 25.6 Tbit/s'],
        ['Latency', 'approx. 5 µs per km of fiber'],
        ['Encryption', 'AES-256 (layer 1) or MACsec'],
      ],
    },
    diagram: 'dwdm',
    related: ['mmr.optics', 'mmr.overview', 'core.superSpine', 'site.campus'],
  },

  'mmr.optics': {
    title: L(`Schautafel: Transceiver und Glasfasertypen`, `Display Board: Transceivers and Fiber Types`),
    subtitle: L(
      `Welche Module und Kabel stecken in einem Rechenzentrum – und warum?`,
      `Which modules and cables are used in a data center – and why?`),
    body: L(
      `Ein **Transceiver** (Sender + Empfänger) ist ein steckbares Modul. Es wandelt die elektrischen Signale des Switches in Licht um und umgekehrt. Die Bauform verrät die Geschwindigkeit:

      - **SFP28**: bis 25 Gbit/s, z. B. für Management-Uplinks.
      - **QSFP28**: 100 Gbit/s (4 Spuren à 25 Gbit/s).
      - **QSFP-DD** und **OSFP**: 400 und 800 Gbit/s (8 Spuren). OSFP ist größer und besser zu kühlen – es gibt ihn schon mit 1,6 Tbit/s.

      Zwei Faserfamilien:

      - **Singlemode** (OS2, gelb): Kern 9 µm, Laser bei 1.310/1.550 nm, Reichweite viele Kilometer. Hyperscaler nutzen sie fast überall.
      - **Multimode** (OM3/OM4, aqua): Kern 50 µm, günstige Laser bei 850 nm, aber bei 100G nur ca. 100 m.

      Zwei Steckerfamilien: **LC-Duplex** (2 Fasern) und **MPO** (12–24 Fasern). Ein 400G-DR4-Modul nutzt z. B. 8 Fasern eines MPO-12: 4 senden, 4 empfangen.

      Für kurze Wege gibt es fertige Kabel:

      - **DAC** (Direct Attach Copper, schwarz): Kupfer, braucht keinen Strom, bei 100G bis ca. 3 m.
      - **AOC** (Active Optical Cable): Glasfaser mit fest montierten Modulen, bis ca. 100 m.

      Energie zählt: Ein 800G-Modul braucht 13–16 W. 10.000 solcher Module ziehen über 130 kW – nur für die Optik.`,
      `A **transceiver** (transmitter + receiver) is a pluggable module. It converts the switch's electrical signals into light and back. The form factor tells you the speed:

      - **SFP28**: up to 25 Gbit/s, e.g. for management uplinks.
      - **QSFP28**: 100 Gbit/s (4 lanes of 25 Gbit/s).
      - **QSFP-DD** and **OSFP**: 400 and 800 Gbit/s (8 lanes). OSFP is larger and easier to cool – it already exists with 1.6 Tbit/s.

      Two fiber families:

      - **Single-mode** (OS2, yellow): 9 µm core, lasers at 1,310/1,550 nm, reach of many kilometers. Hyperscalers use it almost everywhere.
      - **Multimode** (OM3/OM4, aqua): 50 µm core, low-cost lasers at 850 nm, but only about 100 m at 100G.

      Two connector families: **LC duplex** (2 fibers) and **MPO** (12–24 fibers). A 400G-DR4 module, for example, uses 8 fibers of an MPO-12: 4 transmit, 4 receive.

      For short distances there are ready-made cables:

      - **DAC** (direct attach copper, black): copper, needs no power, up to about 3 m at 100G.
      - **AOC** (active optical cable): fiber with permanently attached modules, up to about 100 m.

      Energy matters: an 800G module draws 13–16 W. 10,000 of these modules consume more than 130 kW – just for the optics.`),
    facts: {
      de: [
        ['100G', 'QSFP28 (4 × 25 Gbit/s)'],
        ['400G / 800G', 'QSFP-DD oder OSFP (8 Spuren)'],
        ['Singlemode', 'OS2, gelb, 9 µm, km-Reichweite'],
        ['Multimode', 'OM3/OM4, aqua, 50 µm, ca. 100 m'],
        ['DAC / AOC', 'bis ca. 3 m / bis ca. 100 m'],
      ],
      en: [
        ['100G', 'QSFP28 (4 × 25 Gbit/s)'],
        ['400G / 800G', 'QSFP-DD or OSFP (8 lanes)'],
        ['Single-mode', 'OS2, yellow, 9 µm, km reach'],
        ['Multimode', 'OM3/OM4, aqua, 50 µm, approx. 100 m'],
        ['DAC / AOC', 'up to approx. 3 m / up to approx. 100 m'],
      ],
    },
    diagram: 'osiDc',
    related: ['rack.cabling', 'mmr.odf', 'mmr.dwdm', 'srv.nic'],
  },

  // ============================================================ Meet-Me-Room B
  'mmrB.overview': {
    title: L(`Meet-Me-Room B (Süd)`, `Meet-Me Room B (South)`),
    subtitle: L(
      `Der zweite Treffpunkt der Carrier – bewusst am anderen Ende des Gebäudes.`,
      `The carriers' second meeting point – deliberately at the other end of the building.`),
    body: L(
      `Dieser Raum ist das Gegenstück zu MMR A. Er hat dieselbe Aufgabe, aber eine andere Lage: an der **Südseite** des Gebäudes, rund 90 m Luftlinie von MMR A entfernt. Seine Fasern kommen über **Trasse 2** aus dem Südschacht, meist von anderen Carriern (z. B. Carrier 3 und 4).

      Du findest hier dieselben Stationen wieder: Einführung im Boden, Spleißschrank, **ODF**, Cross-Connect-Feld und Carrier-Racks. Von hier läuft eine eigene Glasfasertrasse durch den Hauptflur in den Kernnetzraum.

      Warum zwei MMRs? Gäbe es nur einen, wäre er ein **Single Point of Failure** (eine einzelne Stelle, deren Ausfall alles lahmlegt). Ein Brand, ein Wasserschaden oder ein Fehler beim Patchen könnte das ganze Rechenzentrum vom Internet trennen. Mit zwei Räumen in getrennten **Brandabschnitten** gilt:

      - Jeder Edge-Router hat Leitungen aus **beiden** MMRs.
      - Die Carrier sind auf beide Räume verteilt – fällt ein Carrier aus, übernehmen die anderen.
      - Fällt MMR A aus, trägt MMR B den gesamten Verkehr. Dafür braucht jede Seite genug Reservekapazität.

      Das ist **Diversität**: nicht nur doppelte Geräte, sondern doppelte Wege – räumlich getrennt. Genau so funktioniert auch die Stromversorgung mit den Pfaden A und B.`,
      `This room is the counterpart to MMR A. It has the same job but a different location: on the **south side** of the building, about 90 m in a straight line from MMR A. Its fibers arrive through **Route 2** from the south manhole, mostly from other carriers (e.g. Carrier 3 and 4).

      You will find the same stations here: entry in the floor, splice cabinet, **ODF**, cross-connect field and carrier racks. From here a separate fiber route runs through the main corridor into the core network room.

      Why two MMRs? If there were only one, it would be a **single point of failure** (a single spot whose failure brings everything down). A fire, water damage or a patching mistake could cut the whole data center off from the internet. With two rooms in separate **fire compartments**:

      - Each edge router has circuits from **both** MMRs.
      - The carriers are spread across both rooms – if one carrier fails, the others take over.
      - If MMR A fails, MMR B carries all traffic. That is why each side needs enough spare capacity.

      This is **diversity**: not just duplicate devices, but duplicate paths – physically separated. The power supply with paths A and B works exactly the same way.`),
    facts: {
      de: [
        ['Lage', 'Südseite, ca. 90 m von MMR A entfernt'],
        ['Zuführung', 'Trasse 2 über den Kabelschacht Süd'],
        ['Fläche', '14 × 17 m = 238 m²'],
        ['Prinzip', 'räumliche Diversität, getrennte Brandabschnitte'],
      ],
      en: [
        ['Location', 'south side, approx. 90 m from MMR A'],
        ['Feed', 'Route 2 via the south manhole'],
        ['Area', '14 × 17 m = 238 m²'],
        ['Principle', 'physical diversity, separate fire compartments'],
      ],
    },
    diagram: 'redundancy',
    related: ['mmr.overview', 'site.manholeS', 'core.edge', 'mmr.odf'],
  },

  // ======================================================= Kernnetzraum (MDA)
  'core.overview': {
    title: L(`Kernnetzraum (MDA)`, `Core Network Room (MDA)`),
    subtitle: L(
      `Die Schaltzentrale zwischen Internet und Datenhallen.`,
      `The control center between the internet and the data halls.`),
    body: L(
      `Du stehst im **Kernnetzraum**. In der Norm TIA-942 heißt er **MDA** (Main Distribution Area, Hauptverteilbereich), in der EN 50173-5 Hauptverteiler. Hier laufen alle Wege zusammen: Aus den MMRs kommen die Leitungen der Carrier, zu den Datenhallen gehen die Glasfasern des Rechenzentrumsnetzes.

      Die Geräte sind nach Aufgaben sortiert:

      - **Edge-Router**: verbinden das Rechenzentrum per BGP mit dem Internet.
      - **DDoS-Schutz und Firewalls**: filtern Angriffe und unerwünschten Verkehr.
      - **L4-Load-Balancer**: verteilen eingehende Verbindungen auf viele Server.
      - **Super-Spines**: der Kern des Rechenzentrumsnetzes; sie verbinden Halle 1, Halle 2 und die Edge.
      - **Out-of-Band-Management**: ein separates Notfallnetz für die Verwaltung.
      - **Zeitserver**: liefert per GPS und PTP die exakte Uhrzeit.

      Das passt zum **OSI-Modell**: Patchfelder gehören zu Schicht 1, Switches arbeiten auf Schicht 2 und 3, Router auf Schicht 3, die Load-Balancer auf Schicht 4.

      Anders als die Datenhallen hat dieser Raum einen klassischen **Doppelboden** (60 cm) und ein **Umluftklimagerät** (CRAC). Alles ist mindestens doppelt vorhanden: zwei Edge-Router, vier Super-Spines, zwei Netzteile pro Gerät.`,
      `You are standing in the **core network room**. The TIA-942 standard calls it the **MDA** (main distribution area); EN 50173-5 calls it the main distributor. All paths meet here: the carrier circuits come in from the MMRs, and the fibers of the data center network go out to the data halls.

      The equipment is sorted by task:

      - **Edge routers**: connect the data center to the internet using BGP.
      - **DDoS protection and firewalls**: filter attacks and unwanted traffic.
      - **L4 load balancers**: distribute incoming connections across many servers.
      - **Super-spines**: the core of the data center network; they connect Hall 1, Hall 2 and the edge.
      - **Out-of-band management**: a separate emergency network for administration.
      - **Time server**: provides the exact time via GPS and PTP.

      This fits the **OSI model**: patch panels belong to layer 1, switches work on layers 2 and 3, routers on layer 3, the load balancers on layer 4.

      Unlike the data halls, this room has a classic **raised floor** (60 cm) and a **CRAC unit** (computer room air conditioner). Everything exists at least twice: two edge routers, four super-spines, two power supplies per device.`),
    facts: {
      de: [
        ['Fläche', '14 × 19 m = 266 m²'],
        ['Norm-Begriff', 'MDA (TIA-942) / Hauptverteiler (EN 50173-5)'],
        ['Internet-Anbindung', '2 Edge-Router (BGP)'],
        ['Fabric-Kern', '4 Super-Spine-Switches'],
        ['Boden und Kühlung', 'Doppelboden 60 cm, CRAC-Gerät'],
      ],
      en: [
        ['Area', '14 × 19 m = 266 m²'],
        ['Standard term', 'MDA (TIA-942) / main distributor (EN 50173-5)'],
        ['Internet connection', '2 edge routers (BGP)'],
        ['Fabric core', '4 super-spine switches'],
        ['Floor and cooling', '60 cm raised floor, CRAC unit'],
      ],
    },
    diagram: 'osiDc',
    related: ['core.edge', 'core.security', 'core.lb', 'core.superSpine', 'core.oob', 'core.raisedFloor'],
  },

  'core.raisedFloor': {
    title: L(`Doppelboden`, `Raised Floor`),
    subtitle: L(
      `Unter den geöffneten Platten siehst du den Hohlraum für Kabel und Kaltluft.`,
      `Under the opened tiles you can see the void for cables and cold air.`),
    body: L(
      `Der Kernnetzraum hat einen **Doppelboden** (raised floor): Auf Stützen steht ein zweiter Boden aus **Platten von 60 × 60 cm**. Darunter liegt ein **60 cm** hoher Hohlraum. Er hat zwei Aufgaben:

      - **Luftkanal (Plenum)**: Das Klimagerät (CRAC) bläst kalte Luft nach unten in den Hohlraum. Durch **Lochplatten** (perforierte Platten mit ca. 25–50 % offener Fläche) strömt sie vor den Racks nach oben.
      - **Kabelweg**: Strom- und Datenkabel können unsichtbar unter dem Boden laufen.

      Beides verträgt sich schlecht. Zu viele Kabel bremsen die Luft – dann wird es an manchen Stellen zu warm. Deshalb liegen Glasfasern heute meist **oben** in Kabelrinnen, und der Boden bleibt möglichst frei.

      Moderne Hyperscale-Hallen wie Halle 1 verzichten ganz auf den Doppelboden. Sie haben einen massiven Betonboden, alle Leitungen hängen oben, und Lüfterwände fluten den Raum mit kalter Luft. Das ist günstiger, trägt schwere Racks besser und ist leichter sauber zu halten.

      Sicherheit:

      - Platten nur mit dem **Plattenheber** (Saugheber) öffnen.
      - Offene Felder sofort absperren – Sturzgefahr!
      - Nie zu viele benachbarte Platten öffnen: Der Boden verliert Stabilität, und die Kaltluft entweicht.
      - Die Stützen sind in den **Potentialausgleich** (Erdung) eingebunden.`,
      `The core network room has a **raised floor**: a second floor made of **60 × 60 cm tiles** stands on pedestals. Underneath is a **60 cm** high void. It has two jobs:

      - **Air channel (plenum)**: the CRAC unit blows cold air down into the void. Through **perforated tiles** (with about 25–50% open area) it flows upwards in front of the racks.
      - **Cable path**: power and data cables can run invisibly under the floor.

      These two jobs do not go well together. Too many cables block the air – then some spots get too warm. That is why fiber is usually routed **overhead** in cable trays today, and the floor is kept as clear as possible.

      Modern hyperscale halls like Hall 1 do without a raised floor completely. They have a solid concrete floor, all lines hang overhead, and fan walls flood the room with cold air. This is cheaper, carries heavy racks better and is easier to keep clean.

      Safety:

      - Only lift tiles with a **tile lifter** (suction lifter).
      - Fence off open areas immediately – risk of falling!
      - Never open too many neighboring tiles: the floor loses stability, and the cold air escapes.
      - The pedestals are connected to the **equipotential bonding** (earthing).`),
    facts: {
      de: [
        ['Plattengröße', '60 × 60 cm'],
        ['Höhe des Hohlraums', '60 cm'],
        ['Lochplatten', 'ca. 25–50 % offene Fläche'],
        ['Funktion', 'Kaltluft-Plenum und Kabelweg'],
        ['Halle 1 im Vergleich', 'Betonboden, Kabel oben, Lüfterwände'],
      ],
      en: [
        ['Tile size', '60 × 60 cm'],
        ['Void height', '60 cm'],
        ['Perforated tiles', 'approx. 25–50% open area'],
        ['Function', 'cold-air plenum and cable path'],
        ['Hall 1 for comparison', 'concrete floor, cables overhead, fan walls'],
      ],
    },
    diagram: 'airflow',
    related: ['core.crac', 'core.overview', 'h1.fiberTray', 'core.cabling'],
  },

  'core.edge': {
    title: L(`Edge-Router – das Tor zum Internet`, `Edge Routers – the Gateway to the Internet`),
    subtitle: L(
      `Hier entscheidet BGP, über welchen Weg Pakete ins Internet und zurück fließen.`,
      `Here BGP decides which path packets take to the internet and back.`),
    body: L(
      `Die zwei **Edge-Router** (Grenzrouter) bilden die Grenze zwischen dem Rechenzentrum und dem Internet. Jeder hat Leitungen aus beiden MMRs. Fällt ein Router aus, übernimmt der andere.

      Sie sprechen **BGP** (Border Gateway Protocol). BGP ist das Routingprotokoll zwischen den über 75.000 **autonomen Systemen** (AS) des Internets – also Netzen mit eigener AS-Nummer, z. B. Provider, Hochschulen oder Cloud-Betreiber. Jedes AS kündigt an: „Diese IP-Präfixe erreichst du über mich.“ Daraus lernen die Router die **volle Routingtabelle**: rund 1 Million IPv4- und über 220.000 IPv6-Präfixe.

      Es gibt zwei Arten von Verbindungen:

      - **Transit**: Ein Carrier verkauft Zugang zum gesamten Internet – gegen Bezahlung.
      - **Peering**: Zwei Netze tauschen direkt den Verkehr ihrer eigenen Kunden aus, meist kostenlos. Das passiert z. B. an einem **Internetknoten** (IXP) wie dem DE-CIX in Frankfurt mit fast 1.100 angeschlossenen Netzen und Spitzen über 18 Tbit/s.

      Unsere Dienste nutzen außerdem **Anycast**: Dieselbe öffentliche IP-Adresse wird von mehreren Standorten weltweit angekündigt. BGP leitet jeden Nutzer automatisch zum – aus Routing-Sicht – nächstgelegenen Standort.

      Sicherheit: Mit **RPKI** prüfen die Router, ob ein Netz ein Präfix überhaupt ankündigen darf. So werden gefälschte Routen („BGP-Hijacking“) abgewehrt.`,
      `The two **edge routers** form the boundary between the data center and the internet. Each one has circuits from both MMRs. If one router fails, the other takes over.

      They speak **BGP** (Border Gateway Protocol). BGP is the routing protocol between the more than 75,000 **autonomous systems** (AS) of the internet – networks with their own AS number, e.g. providers, universities or cloud operators. Each AS announces: "You can reach these IP prefixes through me." From this the routers learn the **full routing table**: about 1 million IPv4 and more than 220,000 IPv6 prefixes.

      There are two types of connections:

      - **Transit**: a carrier sells access to the entire internet – for money.
      - **Peering**: two networks directly exchange the traffic of their own customers, usually free of charge. This happens, for example, at an **internet exchange point** (IXP) such as DE-CIX in Frankfurt, with almost 1,100 connected networks and peaks above 18 Tbit/s.

      Our services also use **anycast**: the same public IP address is announced from several locations worldwide. BGP automatically sends each user to the location that is nearest in routing terms.

      Security: with **RPKI** the routers check whether a network is actually allowed to announce a prefix. This blocks forged routes ("BGP hijacking").`),
    facts: {
      de: [
        ['Anzahl', '2 Edge-Router (redundant)'],
        ['Protokoll', 'BGP-4 über TCP-Port 179'],
        ['Routingtabelle', 'ca. 1 Mio. IPv4- + über 220.000 IPv6-Präfixe'],
        ['Anbindung', 'Transit, Peering (z. B. DE-CIX), Anycast'],
        ['Absicherung', 'RPKI-Prüfung, Präfixfilter'],
      ],
      en: [
        ['Number', '2 edge routers (redundant)'],
        ['Protocol', 'BGP-4 over TCP port 179'],
        ['Routing table', 'approx. 1 million IPv4 + over 220,000 IPv6 prefixes'],
        ['Connectivity', 'transit, peering (e.g. DE-CIX), anycast'],
        ['Protection', 'RPKI validation, prefix filters'],
      ],
    },
    diagram: 'requestFlow',
    related: ['core.security', 'core.lb', 'mmr.xcon', 'mmrB.overview', 'core.superSpine'],
  },

  'core.security': {
    title: L(`DDoS-Schutz und Firewalls`, `DDoS Protection and Firewalls`),
    subtitle: L(
      `Bevor Verkehr die Server erreicht, wird er gefiltert.`,
      `Before traffic reaches the servers, it is filtered.`),
    body: L(
      `Direkt hinter den Edge-Routern stehen die Sicherheitssysteme.

      **DDoS-Schutz**: Bei einem DDoS-Angriff (Distributed Denial of Service) überfluten Tausende gekaperte Geräte – ein **Botnetz** – ein Ziel mit Anfragen. Rekordangriffe erreichten 2025 rund 30 Tbit/s. Man unterscheidet:

      - **Volumen-Angriffe**: z. B. UDP-Fluten oder Reflexion über offene DNS-Server – sie verstopfen die Leitungen.
      - **Protokoll-Angriffe**: z. B. eine SYN-Flut – halboffene TCP-Verbindungen füllen die Tabellen.
      - **Anwendungs-Angriffe**: massenhaft echte HTTP-Anfragen auf Schicht 7.

      Die Abwehr erkennt Muster in Echtzeit und verwirft Angriffspakete („Scrubbing“). Legitimer Verkehr läuft weiter. Anycast hilft mit: Ein Angriff verteilt sich auf viele Standorte.

      **Firewalls** prüfen Pakete nach Regeln. Eine **zustandsbehaftete** (stateful) Firewall merkt sich offene Verbindungen und lässt passende Antworten automatisch durch. Einfachere **ACLs** (Zugriffslisten) auf Routern prüfen nur Adressen und Ports.

      Das Netz ist in **Zonen** getrennt (Segmentierung): Internet, öffentliche Dienste, interne Systeme, Management. Hyperscaler gehen noch weiter: **Zero Trust** heißt, kein Gerät gilt als vertrauenswürdig, nur weil es im eigenen Netz steht. Jeder Zugriff wird geprüft und verschlüsselt. Viele Regeln greifen deshalb direkt am Server.`,
      `Directly behind the edge routers stand the security systems.

      **DDoS protection**: in a DDoS attack (distributed denial of service), thousands of hijacked devices – a **botnet** – flood a target with requests. Record attacks reached about 30 Tbit/s in 2025. There are three kinds:

      - **Volumetric attacks**: e.g. UDP floods or reflection via open DNS servers – they clog the links.
      - **Protocol attacks**: e.g. a SYN flood – half-open TCP connections fill up the tables.
      - **Application attacks**: huge numbers of real HTTP requests on layer 7.

      The defense detects patterns in real time and drops attack packets ("scrubbing"). Legitimate traffic keeps flowing. Anycast helps too: an attack is spread over many locations.

      **Firewalls** check packets against rules. A **stateful** firewall remembers open connections and automatically lets matching replies through. Simpler **ACLs** (access control lists) on routers only check addresses and ports.

      The network is divided into **zones** (segmentation): internet, public services, internal systems, management. Hyperscalers go even further: **zero trust** means that no device is trusted just because it sits inside the own network. Every access is verified and encrypted. That is why many rules are enforced directly at the server.`),
    facts: {
      de: [
        ['Größte Angriffe 2025', 'rund 30 Tbit/s'],
        ['Angriffsarten', 'Volumen, Protokoll, Anwendung (L7)'],
        ['Abwehr', 'Erkennung + Scrubbing, Verteilung per Anycast'],
        ['Firewall-Typen', 'zustandsbehaftet (stateful) und ACLs'],
        ['Prinzip', 'Segmentierung und Zero Trust'],
      ],
      en: [
        ['Largest attacks 2025', 'about 30 Tbit/s'],
        ['Attack types', 'volumetric, protocol, application (L7)'],
        ['Defense', 'detection + scrubbing, spreading via anycast'],
        ['Firewall types', 'stateful and ACLs'],
        ['Principle', 'segmentation and zero trust'],
      ],
    },
    diagram: 'requestFlow',
    related: ['core.edge', 'core.lb', 'h1.frontend', 'core.oob'],
  },

  'core.lb': {
    title: L(`L4-Load-Balancer`, `L4 Load Balancers`),
    subtitle: L(
      `Eine Flotte normaler Server verteilt Millionen Verbindungen auf die richtigen Ziele.`,
      `A fleet of ordinary servers distributes millions of connections to the right destinations.`),
    body: L(
      `Ein **Load-Balancer** (Lastverteiler) verteilt eingehende Verbindungen auf viele Server. Diese hier arbeiten auf **OSI-Schicht 4**: Sie schauen nur auf IP-Adressen und Ports, nicht auf den Inhalt. Das macht sie extrem schnell.

      Statt teurer Spezialgeräte laufen sie als **Software auf Standard-Servern**, z. B. mit eBPF/XDP – kleinen Programmen, die direkt im Linux-Kernel laufen. Bekannte Beispiele sind Maglev (Google) und Katran (Meta, Open Source). Braucht man mehr Leistung, stellt man einfach weitere Server dazu.

      So arbeitet die Flotte:

      - **VIP**: Ein Dienst hat eine virtuelle IP-Adresse. Alle Load-Balancer kündigen sie per BGP an.
      - **ECMP** (Equal-Cost Multi-Path): Der Router sieht mehrere gleich gute Wege und verteilt die Verbindungen per Hash auf alle Load-Balancer.
      - **Konsistentes Hashing**: Jeder Load-Balancer berechnet aus den 5 Werten einer Verbindung (Quell-IP, Ziel-IP, Quellport, Zielport, Protokoll) dasselbe Ziel. So bleibt eine TCP-Verbindung beim selben Server – auch wenn ein Load-Balancer ausfällt.
      - **Health Checks**: Alle paar Sekunden wird geprüft, ob die Zielserver antworten. Kranke Server fliegen aus der Liste.
      - **DSR** (Direct Server Return): Die Antwort geht am Load-Balancer vorbei direkt zum Client. Weil Antworten meist viel größer sind als Anfragen, spart das enorm Kapazität.`,
      `A **load balancer** distributes incoming connections across many servers. These ones work on **OSI layer 4**: they only look at IP addresses and ports, not at the content. That makes them extremely fast.

      Instead of expensive special appliances they run as **software on standard servers**, e.g. with eBPF/XDP – small programs that run directly in the Linux kernel. Well-known examples are Maglev (Google) and Katran (Meta, open source). If more capacity is needed, more servers are simply added.

      How the fleet works:

      - **VIP**: a service has a virtual IP address. All load balancers announce it via BGP.
      - **ECMP** (equal-cost multi-path): the router sees several equally good paths and spreads the connections across all load balancers by hashing.
      - **Consistent hashing**: every load balancer calculates the same destination from the 5 values of a connection (source IP, destination IP, source port, destination port, protocol). So a TCP connection stays with the same server – even if a load balancer fails.
      - **Health checks**: every few seconds the system checks whether the target servers respond. Sick servers are removed from the list.
      - **DSR** (direct server return): the response bypasses the load balancer and goes straight to the client. Since responses are usually much larger than requests, this saves enormous capacity.`),
    facts: {
      de: [
        ['OSI-Schicht', '4 (IP-Adressen, Ports, TCP/UDP)'],
        ['Plattform', 'Software auf Standard-Servern'],
        ['Verteilung', 'BGP + ECMP, konsistentes Hashing'],
        ['Ausfallerkennung', 'Health Checks alle paar Sekunden'],
        ['Rückweg', 'Direct Server Return (DSR)'],
      ],
      en: [
        ['OSI layer', '4 (IP addresses, ports, TCP/UDP)'],
        ['Platform', 'software on standard servers'],
        ['Distribution', 'BGP + ECMP, consistent hashing'],
        ['Failure detection', 'health checks every few seconds'],
        ['Return path', 'direct server return (DSR)'],
      ],
    },
    diagram: 'loadBalancer',
    related: ['core.edge', 'h1.frontend', 'core.superSpine', 'core.security'],
  },

  'core.superSpine': {
    title: L(`Super-Spine – der Kern des Netzes`, `Super-Spine – the Core of the Network`),
    subtitle: L(
      `Vier Switches verbinden alle Hallen, die Edge und die Load-Balancer miteinander.`,
      `Four switches connect all halls, the edge and the load balancers.`),
    body: L(
      `In jeder Datenhalle gibt es ein **Leaf-Spine-Netz**: Die Switches in den Racks (Leafs) hängen an den Spine-Switches der Halle. Damit die Hallen untereinander und mit dem Internet reden können, gibt es eine dritte Ebene: die **Super-Spine**.

      Hier stehen **4 Super-Spine-Switches**. Jeder der 8 Spines in Halle 1 hat Uplinks zu allen vier. Auch die Spines von Halle 2, die Edge-Router und die Load-Balancer sind an die Super-Spines angebunden. So entsteht ein dreistufiges **Clos-Netz**: Leaf → Spine → Super-Spine.

      Wichtige Prinzipien:

      - **ECMP**: Zwischen zwei Punkten gibt es viele gleich gute Wege. Der Switch verteilt die Datenströme per Hash darauf. Fällt ein Super-Spine aus, fehlen nur 25 % der Kapazität – keine Verbindung bricht dauerhaft ab.
      - **Geroutet statt geswitcht**: Jede Leitung ist ein eigenes kleines IP-Netz, z. B. ein /31 mit nur zwei Adressen. Es gibt kein Spanning Tree und keine blockierten Leitungen. Als Routingprotokoll dient oft BGP.
      - **Überbuchung** (Oversubscription): Nach oben gibt es weniger Bandbreite als nach unten. Das ist gewollt, denn der meiste Verkehr bleibt innerhalb einer Halle.

      Die Ports laufen mit **400 oder 800 Gbit/s** über Singlemode-Glasfaser. Aktuelle Switch-Chips schaffen 51,2 Tbit/s, die neueste Generation 102,4 Tbit/s.`,
      `Every data hall has a **leaf-spine network**: the switches in the racks (leaves) connect to the spine switches of the hall. So that the halls can talk to each other and to the internet, there is a third level: the **super-spine**.

      There are **4 super-spine switches** here. Each of the 8 spines in Hall 1 has uplinks to all four. The spines of Hall 2, the edge routers and the load balancers are connected to the super-spines as well. This creates a three-tier **Clos network**: leaf → spine → super-spine.

      Key principles:

      - **ECMP**: between two points there are many equally good paths. The switch spreads the data flows across them by hashing. If one super-spine fails, only 25% of the capacity is lost – no connection breaks for good.
      - **Routed instead of switched**: every link is its own small IP network, e.g. a /31 with only two addresses. There is no spanning tree and there are no blocked links. BGP is often used as the routing protocol.
      - **Oversubscription**: there is less bandwidth upwards than downwards. This is intentional, because most traffic stays inside a hall.

      The ports run at **400 or 800 Gbit/s** over single-mode fiber. Current switch chips handle 51.2 Tbit/s, the newest generation 102.4 Tbit/s.`),
    facts: {
      de: [
        ['Anzahl', '4 Super-Spine-Switches'],
        ['Portgeschwindigkeit', '400G / 800G, Singlemode'],
        ['Topologie', '3-stufiges Clos: Leaf → Spine → Super-Spine'],
        ['Ausfall eines Switches', '–25 % Kapazität, Verkehr läuft weiter'],
        ['Switch-Chips', '51,2 Tbit/s (neueste Generation 102,4 Tbit/s)'],
      ],
      en: [
        ['Number', '4 super-spine switches'],
        ['Port speed', '400G / 800G, single-mode'],
        ['Topology', '3-tier Clos: leaf → spine → super-spine'],
        ['One switch fails', '–25% capacity, traffic keeps flowing'],
        ['Switch chips', '51.2 Tbit/s (newest generation 102.4 Tbit/s)'],
      ],
    },
    diagram: 'leafSpine',
    related: ['h1.leafSpine', 'h1.networkRow', 'core.lb', 'core.edge', 'h2.scaleOut'],
  },

  'core.oob': {
    title: L(`Out-of-Band-Management`, `Out-of-Band Management`),
    subtitle: L(
      `Ein zweites, unabhängiges Netz – der Notfallzugang, wenn das Hauptnetz ausfällt.`,
      `A second, independent network – the emergency access when the main network fails.`),
    body: L(
      `Was passiert, wenn ein fehlerhaftes Update das Produktionsnetz lahmlegt? Dann kommst du über genau dieses Netz nicht mehr an die Geräte, um den Fehler zu beheben. Die Lösung: ein **Out-of-Band-Netz** (OOB), also ein Verwaltungsnetz „außerhalb des Bandes“ – physisch getrennt vom Produktionsnetz.

      Bausteine:

      - **Konsolenserver**: Sie sind über serielle Kabel (RS-232, meist mit RJ45-Stecker) mit dem Konsolenport jedes Routers und Switches verbunden. Damit hast du Zugriff, als stündest du mit dem Laptop direkt am Gerät – auch wenn es keine IP-Verbindung mehr hat.
      - **OOB-Switches**: In jedem Rack verbindet ein eigener 1G-Switch die **BMCs** der Server. Ein BMC (Baseboard Management Controller) ist ein Mini-Computer auf dem Mainboard. Über ihn kannst du einen Server ein- und ausschalten, die Konsole sehen und Sensoren lesen.
      - **Eigene Uplinks**: Das OOB-Netz hat eigene Internetzugänge, oft zusätzlich über Mobilfunk (LTE/5G).

      Das OOB-Netz ist ein Hochsicherheitsbereich: Zugang nur über **Jump-Hosts** (abgesicherte Zwischenrechner) mit Mehr-Faktor-Anmeldung, und alles wird protokolliert.

      Wie wichtig echte Trennung ist, zeigte 2021 der stundenlange Ausfall von Facebook: Auch der Notfallzugang hing am gestörten Netz. Techniker mussten vor Ort in die Rechenzentren.`,
      `What happens if a faulty update brings down the production network? Then you can no longer reach the devices through that very network to fix the fault. The solution: an **out-of-band network** (OOB), a management network "outside the band" – physically separated from the production network.

      Building blocks:

      - **Console servers**: they are connected via serial cables (RS-232, usually with RJ45 plugs) to the console port of every router and switch. This gives you access as if you were standing at the device with a laptop – even if it has lost all IP connectivity.
      - **OOB switches**: in every rack a separate 1G switch connects the servers' **BMCs**. A BMC (baseboard management controller) is a mini computer on the mainboard. With it you can power a server on and off, see its console and read its sensors.
      - **Own uplinks**: the OOB network has its own internet access, often with an additional mobile backup (LTE/5G).

      The OOB network is a high-security area: access only through **jump hosts** (hardened gateway computers) with multi-factor authentication, and everything is logged.

      How important real separation is became clear in 2021 during Facebook's outage of several hours: the emergency access depended on the broken network too. Technicians had to go into the data centers in person.`),
    facts: {
      de: [
        ['Zweck', 'Verwaltung und Notfallzugang, unabhängig vom Produktionsnetz'],
        ['Konsolenserver', 'serieller Zugang (RS-232/RJ45) zu Routern und Switches'],
        ['Pro Rack', '1 OOB-Switch, 48 × 1G zu den BMCs'],
        ['Uplinks', 'eigene Leitungen + Mobilfunk-Backup'],
        ['Zugang', 'Jump-Host, Mehr-Faktor-Anmeldung, Protokollierung'],
      ],
      en: [
        ['Purpose', 'management and emergency access, independent of production'],
        ['Console servers', 'serial access (RS-232/RJ45) to routers and switches'],
        ['Per rack', '1 OOB switch, 48 × 1G to the BMCs'],
        ['Uplinks', 'own circuits + mobile backup'],
        ['Access', 'jump host, multi-factor authentication, logging'],
      ],
    },
    related: ['rack.oob', 'srv.bmc', 'core.time', 'ops.noc'],
  },

  'core.time': {
    title: L(`Zeitserver (GPS/PTP)`, `Time Server (GPS/PTP)`),
    subtitle: L(
      `Tausende Systeme brauchen dieselbe Uhrzeit – auf Mikrosekunden genau.`,
      `Thousands of systems need the same time – accurate to microseconds.`),
    body: L(
      `Jeder Server hat eine eigene Uhr, und jede Uhr geht etwas falsch. Ohne Abgleich laufen sie schon nach einem Tag um Sekunden auseinander. Dieser **Zeitserver** sorgt dafür, dass alle Systeme dieselbe Zeit haben.

      Die Referenz kommt aus dem All: Eine **GNSS-Antenne** auf dem Dach empfängt die Signale von GPS- und Galileo-Satelliten mit ihren Atomuhren. Daraus bestimmt der Empfänger die Zeit auf wenige zehn Nanosekunden genau. Der Zeitserver verteilt sie im Netz:

      - **NTP** (Network Time Protocol, UDP-Port 123): einfach und überall verfügbar, Genauigkeit im LAN etwa 0,1–1 ms.
      - **PTP** (Precision Time Protocol, IEEE 1588): Switches und Netzwerkkarten versehen Pakete direkt in der Hardware mit Zeitstempeln. So erreicht man unter **1 µs**, oft unter 100 ns.

      Fällt der Satellitenempfang aus – durch Störung oder Sabotage mit **Jamming** (Stören) oder **Spoofing** (Fälschen) –, läuft ein **Rubidium-Oszillator** weiter. Er weicht nur etwa 1 µs pro Tag ab. Das nennt man **Holdover**.

      Warum so genau?

      - **Logdateien** von Tausenden Systemen müssen zeitlich zusammenpassen.
      - **TLS-Zertifikate** und Kerberos-Tickets prüfen Gültigkeitszeiten.
      - **Verteilte Datenbanken** ordnen Transaktionen nach Zeitstempeln.
      - Der Finanzhandel verlangt per Gesetz (MiFID II) bis zu 100 µs Genauigkeit.`,
      `Every server has its own clock, and every clock is slightly wrong. Without synchronization they drift apart by seconds within a single day. This **time server** makes sure that all systems share the same time.

      The reference comes from space: a **GNSS antenna** on the roof receives signals from GPS and Galileo satellites with their atomic clocks. From these the receiver determines the time to within a few tens of nanoseconds. The time server distributes it in the network:

      - **NTP** (Network Time Protocol, UDP port 123): simple and available everywhere, accuracy in a LAN about 0.1–1 ms.
      - **PTP** (Precision Time Protocol, IEEE 1588): switches and network cards timestamp packets directly in hardware. This achieves less than **1 µs**, often under 100 ns.

      If satellite reception fails – through interference or sabotage by **jamming** or **spoofing** (faking signals) – a **rubidium oscillator** keeps running. It drifts only about 1 µs per day. This is called **holdover**.

      Why so precise?

      - **Log files** from thousands of systems must line up in time.
      - **TLS certificates** and Kerberos tickets check validity times.
      - **Distributed databases** order transactions by timestamps.
      - Financial trading requires up to 100 µs accuracy by law (MiFID II).`),
    facts: {
      de: [
        ['Referenz', 'GNSS (GPS + Galileo), Antenne auf dem Dach'],
        ['PTP (IEEE 1588)', 'unter 1 µs, oft unter 100 ns'],
        ['NTP', 'ca. 0,1–1 ms im LAN, UDP-Port 123'],
        ['Holdover', 'Rubidium-Oszillator, ca. 1 µs Abweichung pro Tag'],
        ['Bedrohung', 'GPS-Jamming und -Spoofing'],
      ],
      en: [
        ['Reference', 'GNSS (GPS + Galileo), antenna on the roof'],
        ['PTP (IEEE 1588)', 'below 1 µs, often below 100 ns'],
        ['NTP', 'approx. 0.1–1 ms in a LAN, UDP port 123'],
        ['Holdover', 'rubidium oscillator, approx. 1 µs drift per day'],
        ['Threat', 'GPS jamming and spoofing'],
      ],
    },
    related: ['core.oob', 'core.overview', 'h1.frontend', 'ops.noc'],
  },

  'core.cabling': {
    title: L(`Patchgestelle und strukturierte Verkabelung`, `Patch Frames and Structured Cabling`),
    subtitle: L(
      `Ordnung nach Norm – damit auch Zehntausende Fasern beherrschbar bleiben.`,
      `Order according to standards – so that even tens of thousands of fibers stay manageable.`),
    body: L(
      `**Strukturierte Verkabelung** heißt: Die Kabel folgen einem festen, genormten Plan statt „Punkt zu Punkt nach Bedarf“. Maßgeblich sind in Europa die **EN 50173-5** und die **EN 50600-2-4**, international oft die amerikanische **TIA-942-C** (2024). Sie definieren eine Hierarchie:

      - **Eingangsraum** (hier: die MMRs) → **Hauptverteiler** (dieser Kernnetzraum) → **Zonenverteiler** (die Netzwerkreihe jeder Halle) → **Geräteanschluss** (das Patchfeld im Rack)

      Zwischen den Verteilern liegen **MPO-Trunks**: vorkonfektionierte Kabel mit 12 bis 144 Fasern und MPO-Steckern an beiden Enden. Sie werden im Werk gefertigt und geprüft und vor Ort nur noch eingesteckt. **Kassetten** im Patchfeld teilen sie in einzelne LC-Duplex-Ports auf.

      Dabei musst du auf die **Polarität** achten: Der Sender (Tx) an einem Ende muss beim Empfänger (Rx) am anderen Ende ankommen. Die Normen beschreiben dafür feste Methoden (A, B und C).

      Damit das alles beherrschbar bleibt:

      - **Beschriftung** an beiden Kabelenden nach festem Schema (TIA-606 bzw. ISO/IEC 14763-2)
      - **Dokumentation** jeder Verbindung im DCIM
      - **Kabelmanagement**: Führungen, Biegeradien, Klettband statt Kabelbinder
      - **Farben**: gelb = Singlemode, aqua = Multimode, blau = Management-Kupfer`,
      `**Structured cabling** means: cables follow a fixed, standardized plan instead of "point to point as needed". In Europe the key standards are **EN 50173-5** and **EN 50600-2-4**; internationally the American **TIA-942-C** (2024) is often used. They define a hierarchy:

      - **Entrance room** (here: the MMRs) → **main distributor** (this core network room) → **zone distributor** (the network row of each hall) → **equipment outlet** (the patch panel in the rack)

      Between the distributors run **MPO trunks**: pre-terminated cables with 12 to 144 fibers and MPO connectors at both ends. They are made and tested in the factory and only plugged in on site. **Cassettes** in the patch panel break them out into individual LC duplex ports.

      You have to watch the **polarity**: the transmitter (Tx) at one end must arrive at the receiver (Rx) at the other end. The standards define fixed methods for this (A, B and C).

      To keep everything manageable:

      - **Labeling** at both cable ends according to a fixed scheme (TIA-606 or ISO/IEC 14763-2)
      - **Documentation** of every connection in the DCIM
      - **Cable management**: guides, bend radii, hook-and-loop straps instead of cable ties
      - **Colors**: yellow = single-mode, aqua = multimode, blue = management copper`),
    facts: {
      de: [
        ['Normen', 'EN 50173-5, EN 50600-2-4, TIA-942-C'],
        ['Hierarchie', 'MMR → Hauptverteiler → Zonenverteiler → Rack'],
        ['Trunks', 'vorkonfektionierte MPO-Kabel, 12–144 Fasern'],
        ['Aufteilung', 'Kassette: MPO → LC-Duplex'],
        ['Kennzeichnung', 'TIA-606 / ISO/IEC 14763-2'],
      ],
      en: [
        ['Standards', 'EN 50173-5, EN 50600-2-4, TIA-942-C'],
        ['Hierarchy', 'MMR → main distributor → zone distributor → rack'],
        ['Trunks', 'pre-terminated MPO cables, 12–144 fibers'],
        ['Breakout', 'cassette: MPO → LC duplex'],
        ['Labeling', 'TIA-606 / ISO/IEC 14763-2'],
      ],
    },
    diagram: 'fiberPath',
    related: ['mmr.odf', 'rack.patch', 'h1.fiberTray', 'core.raisedFloor'],
  },

  // ============================================================ Datenhalle 1
  'h1.networkRow': {
    title: L(`Netzwerkreihe – die Spines von Halle 1`, `Network Row – the Spines of Hall 1`),
    subtitle: L(
      `Acht große Spine-Switches verbinden alle Racks der Halle miteinander.`,
      `Eight large spine switches connect all racks in the hall with each other.`),
    body: L(
      `Entlang der Nordwand steht die **Netzwerkreihe**. Sie ist der **Zonenverteiler** der Halle. Hier stehen die **8 Spine-Switches** und daneben **Glasfaser-Patchgestelle**.

      Ein Spine ist kein kleiner Switch, sondern ein **modulares Chassis**, fast so groß wie ein Kühlschrank:

      - **Linecards** mit vielen 400G-Ports (z. B. 36 pro Karte); man steckt so viele ein, wie man braucht.
      - **Fabric-Module** verbinden die Linecards im Inneren.
      - Zwei **Supervisor-Module** (Steuerung), redundante Netzteile und Lüfter.

      Jeder Spine hat zu **jedem Rack** der Halle genau eine Verbindung mit 400 Gbit/s – bei Vollausbau 384 Stück. Dazu kommen Uplinks zu den 4 Super-Spines im Kernnetzraum. Mit allen Optiken braucht ein Chassis über 10 kW.

      Die Verkabelung läuft so: Von jedem Rack kommt ein **MPO-Trunk** über die gelbe Kabelrinne zu den Patchgestellen. Dort wird jede Faser per Patchkabel an den richtigen Spine-Port geführt. Ein Tausch oder eine Erweiterung erfordert so kein neues Kabel durch die Halle – nur Umstecken am Patchfeld.

      Die Reihe steht mittig an der Nordwand, damit die Wege kurz bleiben: Bis zum entferntesten Rack sind es weniger als 60 m Kabel. Die Frontend-Racks in Pod 1 stehen gleich nebenan.`,
      `Along the north wall stands the **network row**. It is the hall's **zone distributor**. Here you find the **8 spine switches** and next to them **fiber patch frames**.

      A spine is not a small switch but a **modular chassis**, almost as big as a fridge:

      - **Line cards** with many 400G ports (e.g. 36 per card); you insert as many as you need.
      - **Fabric modules** connect the line cards inside.
      - Two **supervisor modules** (control), redundant power supplies and fans.

      Each spine has exactly one 400 Gbit/s link to **every rack** in the hall – 384 of them when fully built out. On top of that come uplinks to the 4 super-spines in the core network room. With all optics, one chassis draws more than 10 kW.

      The cabling works like this: from each rack an **MPO trunk** runs over the yellow cable tray to the patch frames. There, every fiber is patched to the correct spine port. So a replacement or an expansion needs no new cable through the hall – just re-patching at the panel.

      The row sits in the middle of the north wall so that paths stay short: the farthest rack is less than 60 m of cable away. The frontend racks in pod 1 are right next door.`),
    facts: {
      de: [
        ['Spines', '8 modulare Chassis'],
        ['Downlinks pro Spine', 'bis zu 384 × 400 Gbit/s (einer pro Rack)'],
        ['Uplinks', 'zu allen 4 Super-Spines'],
        ['Leistungsaufnahme', 'über 10 kW pro Chassis inkl. Optiken'],
        ['Verkabelung', 'MPO-Trunks über Patchgestelle'],
      ],
      en: [
        ['Spines', '8 modular chassis'],
        ['Downlinks per spine', 'up to 384 × 400 Gbit/s (one per rack)'],
        ['Uplinks', 'to all 4 super-spines'],
        ['Power draw', 'over 10 kW per chassis incl. optics'],
        ['Cabling', 'MPO trunks via patch frames'],
      ],
    },
    diagram: 'leafSpine',
    related: ['h1.leafSpine', 'rack.tor', 'core.superSpine', 'h1.fiberTray', 'h1.frontend'],
  },

  'h1.leafSpine': {
    title: L(`Leaf-Spine-Architektur (Clos)`, `Leaf-Spine Architecture (Clos)`),
    subtitle: L(
      `Jedes Rack ist mit jedem Spine verbunden – so liegen zwischen zwei Servern in verschiedenen Racks immer genau drei Switches.`,
      `Every rack is connected to every spine – so there are always exactly three switches between two servers in different racks.`),
    body: L(
      `Moderne Rechenzentren nutzen eine **Leaf-Spine-Architektur**. Sie geht auf den Ingenieur Charles **Clos** zurück, der 1953 Telefonvermittlungen nach diesem Prinzip entwarf. Die Regeln sind einfach:

      - Jeder **Leaf** (der ToR-Switch oben im Rack) ist mit **jedem Spine** verbunden.
      - Leafs sind nie untereinander verbunden, Spines auch nicht.

      In Halle 1 hat jeder Leaf 8 Uplinks mit je 400 Gbit/s – einen zu jedem der 8 Spines. Ein Server in Rack 12 erreicht einen Server in Rack 200 also immer über **Leaf → Spine → Leaf**. Drei Switches, gleiche Latenz auf jedem Weg.

      Welcher Spine genommen wird, entscheidet **ECMP** (Equal-Cost Multi-Path): Der Leaf berechnet einen Hash aus Adressen und Ports und verteilt die Datenströme gleichmäßig auf alle 8 Wege. Fällt ein Spine aus, fehlen nur 12,5 % der Kapazität.

      Der Unterschied zum klassischen Firmennetz (Access – Distribution – Core): Dort blockiert **Spanning Tree** redundante Leitungen, um Schleifen zu verhindern. Hier ist alles **geroutet** (Schicht 3) – alle Leitungen arbeiten gleichzeitig.

      Der meiste Verkehr fließt **Ost-West**, also von Server zu Server – oft über 70 %. Für Kundennetze legt man mit **VXLAN** und **EVPN** virtuelle Schicht-2-Netze über das geroutete Netz. VXLAN ist wie ein VLAN, das über Router hinweg reicht – mit über 16 Millionen statt 4.094 möglichen Netzen.`,
      `Modern data centers use a **leaf-spine architecture**. It goes back to the engineer Charles **Clos**, who designed telephone exchanges on this principle in 1953. The rules are simple:

      - Every **leaf** (the ToR switch at the top of the rack) is connected to **every spine**.
      - Leaves are never connected to each other, and neither are spines.

      In Hall 1 every leaf has 8 uplinks at 400 Gbit/s each – one to each of the 8 spines. So a server in rack 12 always reaches a server in rack 200 via **leaf → spine → leaf**. Three switches, the same latency on every path.

      Which spine is used is decided by **ECMP** (equal-cost multi-path): the leaf calculates a hash from addresses and ports and spreads the data flows evenly across all 8 paths. If one spine fails, only 12.5% of the capacity is lost.

      The difference from a classic enterprise network (access – distribution – core): there, **spanning tree** blocks redundant links to prevent loops. Here everything is **routed** (layer 3) – all links work at the same time.

      Most traffic flows **east-west**, i.e. from server to server – often more than 70%. For customer networks, **VXLAN** and **EVPN** lay virtual layer 2 networks over the routed network. VXLAN is like a VLAN that reaches across routers – with over 16 million instead of 4,094 possible networks.`),
    facts: {
      de: [
        ['Leafs', '1 ToR-Switch pro Rack (bis 384)'],
        ['Spines', '8 in der Netzwerkreihe'],
        ['Uplinks pro Leaf', '8 × 400 Gbit/s = 3,2 Tbit/s'],
        ['Weg zwischen zwei Racks', 'Leaf → Spine → Leaf (3 Switches)'],
        ['Ausfall eines Spines', '–12,5 % Kapazität'],
        ['Overlay', 'VXLAN mit EVPN'],
      ],
      en: [
        ['Leaves', '1 ToR switch per rack (up to 384)'],
        ['Spines', '8 in the network row'],
        ['Uplinks per leaf', '8 × 400 Gbit/s = 3.2 Tbit/s'],
        ['Path between two racks', 'leaf → spine → leaf (3 switches)'],
        ['One spine fails', '–12.5% capacity'],
        ['Overlay', 'VXLAN with EVPN'],
      ],
    },
    diagram: 'leafSpine',
    related: ['h1.networkRow', 'rack.tor', 'core.superSpine', 'h2.scaleOut'],
  },

  'h1.fiberTray': {
    title: L(`Gelbe Glasfaser-Kabelrinnen`, `Yellow Fiber Trays`),
    subtitle: L(
      `Über den Racks laufen die Glasfasern in eigenen, gelben Kanälen – getrennt vom Strom.`,
      `Above the racks the fibers run in their own yellow channels – separated from power.`),
    body: L(
      `Schau nach oben: Über den Rackreihen hängen **gelbe Kabelrinnen** aus Kunststoff. Gelb steht im ganzen Gebäude für **Glasfaser**. Darin laufen die MPO-Trunks von der Netzwerkreihe zu jedem einzelnen Rack.

      Woher kommt die Faser? Vom Kernnetzraum läuft eine Trasse durch den Hauptflur, tritt an der Südwand in die Halle ein und führt über den Mittelgang zur Netzwerkreihe an der Nordwand. Von dort verzweigt sie sich über alle Reihen.

      Warum eigene Rinnen?

      - **Mechanischer Schutz**: Glasfaser verträgt keinen Druck und keine Knicke. Schwere Stromkabel würden sie quetschen.
      - **Trennung vom Strom**: Die Stromschienen (Busways) hängen auf einer eigenen Ebene. Bei Kupfer-Datenkabeln ist Abstand zu Stromleitungen wegen Störungen Pflicht (EN 50174-2). Glasfaser ist gegen elektromagnetische Störungen immun – die Trennung schafft trotzdem Ordnung und Sicherheit bei Arbeiten.
      - **Biegeradius**: An den Abgängen zu den Racks sorgen gerundete **Wasserfall-Abgänge** dafür, dass kein Kabel abknickt.
      - **Luft**: Kabel oben statt im Boden – nichts blockiert die Kühlluft.

      Die Rinnen werden höchstens etwa zur Hälfte gefüllt. So bleibt Platz für Erweiterungen, und kein Kabel wird von anderen erdrückt. Die Kabel sind halogenfrei: Im Brandfall entstehen keine ätzenden Gase.`,
      `Look up: above the rack rows hang **yellow cable trays** made of plastic. Throughout the building, yellow stands for **fiber**. They carry the MPO trunks from the network row to every single rack.

      Where does the fiber come from? From the core network room a route runs through the main corridor, enters the hall at the south wall and leads above the center aisle to the network row at the north wall. From there it branches out over all rows.

      Why separate trays?

      - **Mechanical protection**: fiber cannot stand pressure or kinks. Heavy power cables would crush it.
      - **Separation from power**: the busways hang on their own level. For copper data cables, keeping distance from power lines is mandatory because of interference (EN 50174-2). Fiber is immune to electromagnetic interference – but the separation still creates order and safety during work.
      - **Bend radius**: at the drops to the racks, rounded **waterfall exits** make sure no cable kinks.
      - **Air**: cables overhead instead of under the floor – nothing blocks the cooling air.

      The trays are filled to about half at most. This leaves room for expansion, and no cable is crushed by others. The cables are halogen-free: in a fire they do not release corrosive gases.`),
    facts: {
      de: [
        ['Farbe', 'gelb = Glasfaser'],
        ['Höhe', 'ca. 2,75 m, über den Racks'],
        ['Inhalt', 'MPO-Trunks Netzwerkreihe → Racks'],
        ['Füllgrad', 'max. ca. 50 %'],
        ['Trennung', 'eigene Ebene, getrennt von den Stromschienen'],
      ],
      en: [
        ['Color', 'yellow = fiber'],
        ['Height', 'approx. 2.75 m, above the racks'],
        ['Contents', 'MPO trunks network row → racks'],
        ['Fill level', 'max. approx. 50%'],
        ['Separation', 'own level, separated from the busways'],
      ],
    },
    diagram: 'fiberPath',
    related: ['h1.networkRow', 'rack.patch', 'core.cabling', 'h1.busway'],
  },

  'h1.frontend': {
    title: L(`Frontend-Racks – L7-Proxys`, `Frontend Racks – L7 Proxies`),
    subtitle: L(
      `Hier wird HTTPS entschlüsselt und jede Anfrage zum richtigen Dienst geleitet.`,
      `Here HTTPS is decrypted and every request is routed to the right service.`),
    body: L(
      `Die Racks in Pod 1 nahe der Netzwerkreihe sind die **Frontends**. Auf ihren Servern laufen **Reverse-Proxys**, auch **L7-Load-Balancer** genannt. Sie arbeiten auf **OSI-Schicht 7** und verstehen HTTP – anders als die L4-Load-Balancer im Kernnetzraum, die nur Adressen und Ports sehen.

      Was ein Frontend-Proxy erledigt:

      - **TLS-Terminierung**: Er führt den TLS-Handshake mit deinem Browser und entschlüsselt die Anfrage. Dafür liegen hier die Zertifikate und privaten Schlüssel, oft geschützt in Hardware-Sicherheitsmodulen (HSM). Viele Proxys nutzen schon einen hybriden, **quantensicheren** Schlüsselaustausch (ML-KEM).
      - **Routing nach Inhalt**: Anhand von Hostname und Pfad (z. B. /login oder /video) wählt er den passenden Backend-Dienst.
      - **HTTP/2 und HTTP/3**: HTTP/3 läuft über **QUIC** auf UDP-Port 443 statt über TCP.
      - **Schutz**: Web Application Firewall (WAF), Ratenbegrenzung, Bot-Erkennung.
      - **Weiterleitung**: Zum Backend geht die Anfrage wieder verschlüsselt (mTLS – beide Seiten weisen sich mit Zertifikaten aus).

      Zertifikate müssen immer öfter erneuert werden: Seit März 2026 sind öffentliche TLS-Zertifikate höchstens 200 Tage gültig, ab März 2027 nur noch 100 und ab 2029 nur noch 47 Tage. Deshalb läuft das Erneuern vollautomatisch, z. B. über das **ACME**-Protokoll.`,
      `The racks in pod 1 near the network row are the **frontends**. Their servers run **reverse proxies**, also called **L7 load balancers**. They work on **OSI layer 7** and understand HTTP – unlike the L4 load balancers in the core network room, which only see addresses and ports.

      What a frontend proxy does:

      - **TLS termination**: it performs the TLS handshake with your browser and decrypts the request. That is why the certificates and private keys are kept here, often protected in hardware security modules (HSM). Many proxies already use a hybrid, **quantum-safe** key exchange (ML-KEM).
      - **Content-based routing**: based on hostname and path (e.g. /login or /video) it chooses the right backend service.
      - **HTTP/2 and HTTP/3**: HTTP/3 runs over **QUIC** on UDP port 443 instead of TCP.
      - **Protection**: web application firewall (WAF), rate limiting, bot detection.
      - **Forwarding**: the request travels to the backend encrypted again (mTLS – both sides prove their identity with certificates).

      Certificates must be renewed more and more often: since March 2026, public TLS certificates are valid for at most 200 days, from March 2027 only 100 days and from 2029 only 47 days. That is why renewal is fully automated, e.g. with the **ACME** protocol.`),
    facts: {
      de: [
        ['OSI-Schicht', '7 (HTTP/HTTPS)'],
        ['Aufgaben', 'TLS-Terminierung, Routing, WAF, Ratenbegrenzung'],
        ['Protokolle', 'HTTP/2 (TCP), HTTP/3 (QUIC über UDP 443)'],
        ['Zertifikatslaufzeit', 'max. 200 Tage (ab 2029: 47 Tage)'],
        ['Lage', 'Pod 1, nahe der Netzwerkreihe'],
      ],
      en: [
        ['OSI layer', '7 (HTTP/HTTPS)'],
        ['Tasks', 'TLS termination, routing, WAF, rate limiting'],
        ['Protocols', 'HTTP/2 (TCP), HTTP/3 (QUIC over UDP 443)'],
        ['Certificate lifetime', 'max. 200 days (from 2029: 47 days)'],
        ['Location', 'pod 1, near the network row'],
      ],
    },
    diagram: 'requestFlow',
    related: ['core.lb', 'h1.networkRow', 'h1.computeRow', 'core.security'],
  },

  // ============================================================ Hero-Rack
  'rack.tor': {
    title: L(`ToR-Switch (Leaf)`, `ToR Switch (Leaf)`),
    subtitle: L(
      `Der Switch oben im Rack verbindet 36 Server mit den 8 Spines der Halle.`,
      `The switch at the top of the rack connects 36 servers to the hall's 8 spines.`),
    body: L(
      `Ganz oben im Rack sitzt der **ToR-Switch** (Top of Rack). Im Leaf-Spine-Netz ist er der **Leaf**. Er hat zwei Arten von Ports:

      - **48 × 100 Gbit/s nach unten** (Bauform QSFP28) für die Server. In diesem Rack sind 36 belegt – jeder 1U-Server hat eine 100G-Netzwerkkarte, verbunden per DAC-Kupferkabel.
      - **8 × 400 Gbit/s nach oben** (Bauform QSFP-DD) – je ein Uplink zu jedem der 8 Spines.

      Jetzt rechnen wir die **Überbuchung** (Oversubscription) aus:

      - nach unten: 48 × 100 Gbit/s = **4,8 Tbit/s**
      - nach oben: 8 × 400 Gbit/s = **3,2 Tbit/s**
      - Verhältnis: 4,8 : 3,2 = **1,5 : 1**

      Würden alle Server gleichzeitig mit voller Leistung aus dem Rack hinaus senden, reichten die Uplinks also nicht ganz. In der Praxis passiert das selten. Mit nur 36 belegten Ports sind es sogar nur 3,6 : 3,2 = 1,125 : 1.

      Der ToR ist ein **Layer-3-Switch**: Er routet. Das Rack bildet ein eigenes IP-Subnetz, z. B. ein /26 mit 62 nutzbaren Adressen – genug für 36 Server und das Gateway. Der ToR ist das **Default-Gateway** der Server. Nach oben lernt er die Wege per **BGP** und verteilt den Verkehr per ECMP auf alle 8 Uplinks.`,
      `At the very top of the rack sits the **ToR switch** (top of rack). In the leaf-spine network it is the **leaf**. It has two kinds of ports:

      - **48 × 100 Gbit/s downwards** (QSFP28 form factor) for the servers. In this rack 36 are in use – every 1U server has one 100G network card, connected with a DAC copper cable.
      - **8 × 400 Gbit/s upwards** (QSFP-DD form factor) – one uplink to each of the 8 spines.

      Now let's calculate the **oversubscription**:

      - downwards: 48 × 100 Gbit/s = **4.8 Tbit/s**
      - upwards: 8 × 400 Gbit/s = **3.2 Tbit/s**
      - ratio: 4.8 : 3.2 = **1.5:1**

      So if all servers sent at full speed out of the rack at the same time, the uplinks would not quite be enough. In practice this rarely happens. With only 36 ports in use the ratio is even just 3.6 : 3.2 = 1.125:1.

      The ToR is a **layer 3 switch**: it routes. The rack forms its own IP subnet, e.g. a /26 with 62 usable addresses – enough for 36 servers and the gateway. The ToR is the servers' **default gateway**. Upwards it learns the paths via **BGP** and spreads the traffic across all 8 uplinks using ECMP.`),
    facts: {
      de: [
        ['Server-Ports', '48 × 100G (QSFP28), 36 belegt'],
        ['Uplinks', '8 × 400G (QSFP-DD), je einer pro Spine'],
        ['Kapazität unten / oben', '4,8 / 3,2 Tbit/s'],
        ['Überbuchung', '1,5 : 1 (bei 36 Servern 1,125 : 1)'],
        ['Rolle', 'Layer-3-Gateway, BGP, ECMP über 8 Wege'],
      ],
      en: [
        ['Server ports', '48 × 100G (QSFP28), 36 in use'],
        ['Uplinks', '8 × 400G (QSFP-DD), one per spine'],
        ['Capacity down / up', '4.8 / 3.2 Tbit/s'],
        ['Oversubscription', '1.5:1 (with 36 servers 1.125:1)'],
        ['Role', 'layer 3 gateway, BGP, ECMP across 8 paths'],
      ],
    },
    diagram: 'leafSpine',
    related: ['h1.leafSpine', 'rack.patch', 'rack.cabling', 'rack.oob', 'srv.nic'],
  },

  'rack.oob': {
    title: L(`OOB-Switch im Rack`, `OOB Switch in the Rack`),
    subtitle: L(
      `Ein eigener kleiner Switch verbindet die Management-Controller aller Server.`,
      `A separate small switch connects the management controllers of all servers.`),
    body: L(
      `Oben im Rack, nahe dem ToR-Switch, sitzt ein zweiter, kleinerer Switch: der **OOB-Switch** (Out-of-Band). Er gehört zum Verwaltungsnetz und hat nichts mit dem Kundenverkehr zu tun.

      - **48 × 1 Gbit/s** Kupfer-Ports (RJ45) mit **blauen Cat6-Kabeln**
      - angeschlossen sind die **BMCs** der 36 Server, der Management-Port des ToR-Switches und die beiden Rack-PDUs (Stromverteiler A und B)
      - **Uplinks** per Glasfaser zum OOB-Netz in der Netzwerkreihe und im Kernnetzraum

      Ein **BMC** (Baseboard Management Controller) ist ein eigener kleiner Computer auf dem Server-Mainboard. Er läuft, sobald Strom anliegt – auch wenn der Server ausgeschaltet ist. Über ihn können Techniker:

      - den Server ein- und ausschalten oder neu starten,
      - den Bildschirm sehen und die Tastatur bedienen (Remote-Konsole),
      - Temperaturen, Lüfter und Netzteile auslesen,
      - Firmware aktualisieren und das Betriebssystem neu installieren.

      Angesprochen wird der BMC heute über **Redfish**, eine REST-Schnittstelle über HTTPS. Das ältere **IPMI** gilt als unsicher.

      Warum nur 1 Gbit/s? Management braucht kaum Bandbreite, aber hohe Verfügbarkeit. Das OOB-Netz ist ein eigenes IP-Netz und streng abgeschottet: Wer darauf Zugriff hat, kontrolliert die Hardware.`,
      `Near the ToR switch at the top of the rack sits a second, smaller switch: the **OOB switch** (out-of-band). It belongs to the management network and has nothing to do with customer traffic.

      - **48 × 1 Gbit/s** copper ports (RJ45) with **blue Cat6 cables**
      - connected are the **BMCs** of the 36 servers, the management port of the ToR switch and the two rack PDUs (power distribution units A and B)
      - **uplinks** via fiber to the OOB network in the network row and the core network room

      A **BMC** (baseboard management controller) is a separate small computer on the server mainboard. It runs as soon as power is connected – even when the server is switched off. With it, technicians can:

      - switch the server on and off or restart it,
      - see the screen and use the keyboard (remote console),
      - read temperatures, fans and power supplies,
      - update firmware and reinstall the operating system.

      Today the BMC is controlled via **Redfish**, a REST interface over HTTPS. The older **IPMI** is considered insecure.

      Why only 1 Gbit/s? Management needs hardly any bandwidth, but high availability. The OOB network is a separate IP network and strictly isolated: whoever has access to it controls the hardware.`),
    facts: {
      de: [
        ['Ports', '48 × 1G RJ45 (Cat6, blau)'],
        ['Angeschlossen', '36 BMCs, ToR-Management, 2 Rack-PDUs'],
        ['Uplinks', 'Glasfaser zum OOB-Netz'],
        ['Protokolle', 'Redfish (REST/HTTPS), IPMI (veraltet)'],
      ],
      en: [
        ['Ports', '48 × 1G RJ45 (Cat6, blue)'],
        ['Connected', '36 BMCs, ToR management, 2 rack PDUs'],
        ['Uplinks', 'fiber to the OOB network'],
        ['Protocols', 'Redfish (REST/HTTPS), IPMI (legacy)'],
      ],
    },
    diagram: 'rackElevation',
    related: ['core.oob', 'srv.bmc', 'rack.tor', 'rack.pdu'],
  },

  'rack.patch': {
    title: L(`Glasfaser-Kassette im Rack`, `Fiber Cassette Panel in the Rack`),
    subtitle: L(
      `Hier endet der MPO-Trunk aus der Netzwerkreihe und wird auf LC-Ports aufgeteilt.`,
      `Here the MPO trunk from the network row ends and is broken out into LC ports.`),
    body: L(
      `Ganz oben im Rack sitzt ein flaches **Patchfeld mit Kassetten**. Es ist der **Geräteanschluss** der strukturierten Verkabelung – das letzte Stück fest verlegter Glasfaser.

      So kommt die Faser hier an:

      - Von der Netzwerkreihe läuft ein **MPO-Trunk** über die gelbe Kabelrinne bis zu diesem Rack. Ein Trunk ist ein vorkonfektioniertes Kabel mit vielen Fasern und **MPO-Steckern**.
      - Er steckt hinten in einer **Kassette**. Darin werden die Fasern aufgeteilt (Breakout).
      - Vorne hat die Kassette **LC-Duplex-Ports**. Jeder Port ist ein Faserpaar: Senden und Empfangen.
      - Kurze gelbe **LC-Patchkabel** führen von dort zu den 8 Uplink-Transceivern des ToR-Switches.

      Rechnen wir: 8 Uplinks × 2 Fasern = **16 Fasern**. Dazu kommen Fasern für das OOB-Netz und **Reserve** für spätere Erweiterungen. Ein Uplink-Modul wie 400G-FR4 überträgt übrigens 4 Wellenlängen auf einem einzigen Faserpaar – ein kleines Wellenlängen-Multiplex.

      Warum der Umweg über eine Kassette? Der Trunk bleibt fest liegen und wird nie angefasst. Geht ein Transceiver kaputt oder ändert sich etwas, steckt man nur das kurze Patchkabel um. Das schont die Fasern und spart Zeit.

      Achte auf die **Polarität**: Was am Spine sendet (Tx), muss am ToR beim Empfänger (Rx) ankommen. Und wie immer gilt: erst reinigen, dann stecken.`,
      `At the very top of the rack sits a flat **cassette patch panel**. It is the **equipment outlet** of the structured cabling – the last piece of permanently installed fiber.

      This is how the fiber arrives here:

      - From the network row an **MPO trunk** runs over the yellow cable tray to this rack. A trunk is a pre-terminated cable with many fibers and **MPO connectors**.
      - It plugs into the back of a **cassette**. Inside, the fibers are split up (breakout).
      - On the front the cassette has **LC duplex ports**. Each port is one fiber pair: transmit and receive.
      - Short yellow **LC patch cords** run from there to the 8 uplink transceivers of the ToR switch.

      Let's calculate: 8 uplinks × 2 fibers = **16 fibers**. On top come fibers for the OOB network and a **reserve** for future expansion. By the way, an uplink module such as 400G-FR4 carries 4 wavelengths on a single fiber pair – a small wavelength multiplex.

      Why the detour through a cassette? The trunk stays in place and is never touched. If a transceiver breaks or something changes, only the short patch cord is re-plugged. This protects the fibers and saves time.

      Watch the **polarity**: what the spine transmits (Tx) must arrive at the receiver (Rx) of the ToR. And as always: clean first, then plug in.`),
    facts: {
      de: [
        ['Eingang', 'MPO-Trunk aus der Netzwerkreihe'],
        ['Ausgang', 'LC-Duplex-Ports (Tx/Rx)'],
        ['Bedarf', '8 Uplinks × 2 Fasern = 16 Fasern + OOB + Reserve'],
        ['Fasertyp', 'Singlemode OS2 (gelb)'],
        ['Regel', 'Trunk nie umstecken, nur Patchkabel'],
      ],
      en: [
        ['Input', 'MPO trunk from the network row'],
        ['Output', 'LC duplex ports (Tx/Rx)'],
        ['Requirement', '8 uplinks × 2 fibers = 16 fibers + OOB + reserve'],
        ['Fiber type', 'single-mode OS2 (yellow)'],
        ['Rule', 'never re-plug the trunk, only patch cords'],
      ],
    },
    diagram: 'rackElevation',
    related: ['rack.tor', 'h1.fiberTray', 'core.cabling', 'h1.networkRow'],
  },

  'rack.cabling': {
    title: L(`Verkabelung im Rack`, `In-Rack Cabling`),
    subtitle: L(
      `Schwarz, blau, gelb: Jede Kabelfarbe hat im Rack eine Aufgabe.`,
      `Black, blue, yellow: every cable color has a job in the rack.`),
    body: L(
      `Im Rack verlaufen drei Arten von Datenkabeln – du erkennst sie an der Farbe:

      - **Schwarz – DAC** (Direct Attach Copper): 36 Kupferkabel mit fest angebauten QSFP28-Steckern verbinden die Netzwerkkarten der Server (100 Gbit/s) mit dem ToR-Switch. Länge 1–3 m.
      - **Blau – Cat6**: Kupferkabel mit RJ45-Steckern von den BMCs zum OOB-Switch (1 Gbit/s).
      - **Gelb – Singlemode-Glasfaser**: kurze LC-Patchkabel von der Kassette zu den Uplinks des ToR.

      Warum Kupfer für die Server? Ein **passives DAC** braucht keinen Strom, verzögert praktisch nichts durch Signalumwandlung und ist billig und robust. Der Nachteil: Bei 100 Gbit/s reicht es nur wenige Meter, bei 800 Gbit/s nur noch rund 2 m. Außerdem ist es dick und steif. Für längere Wege nimmt man ein **AOC** (Active Optical Cable): ein Glasfaserkabel mit fest eingebauten Optiken, bis ca. 100 m.

      Regeln für gutes Kabelmanagement:

      - **Seitliche Kabelführungen** nutzen und Kabel mit **Klettband** bündeln – Kabelbinder können Fasern quetschen.
      - Den **Luftstrom** nicht blockieren: Hinten strömt die heiße Luft aus.
      - **Biegeradius** einhalten, nichts stramm ziehen.
      - Jedes Kabel an **beiden Enden beschriften** – Port, Gerät, Rack.

      Ein ordentliches Rack ist kein Selbstzweck: Bei einer Störung findest du den Fehler schneller und tauschst Teile, ohne andere Kabel zu lösen.`,
      `Three kinds of data cables run inside the rack – you can tell them apart by their color:

      - **Black – DAC** (direct attach copper): 36 copper cables with permanently attached QSFP28 plugs connect the servers' network cards (100 Gbit/s) to the ToR switch. Length 1–3 m.
      - **Blue – Cat6**: copper cables with RJ45 plugs from the BMCs to the OOB switch (1 Gbit/s).
      - **Yellow – single-mode fiber**: short LC patch cords from the cassette to the ToR's uplinks.

      Why copper for the servers? A **passive DAC** needs no power, adds practically no delay from signal conversion, and is cheap and robust. The downside: at 100 Gbit/s it only reaches a few meters, at 800 Gbit/s only about 2 m. It is also thick and stiff. For longer distances an **AOC** (active optical cable) is used: a fiber cable with built-in optics, up to about 100 m.

      Rules for good cable management:

      - Use the **side cable managers** and bundle cables with **hook-and-loop straps** – cable ties can crush fibers.
      - Do not block the **airflow**: the hot air exits at the back.
      - Respect the **bend radius** and never pull anything tight.
      - **Label every cable at both ends** – port, device, rack.

      A tidy rack is not an end in itself: when there is a fault, you find the problem faster and can replace parts without loosening other cables.`),
    facts: {
      de: [
        ['Server → ToR', '36 × DAC, 100G, 1–3 m (schwarz)'],
        ['BMC → OOB-Switch', 'Cat6, 1G (blau)'],
        ['Kassette → ToR', 'LC-Patchkabel Singlemode (gelb)'],
        ['DAC-Reichweite', '100G: wenige Meter, 800G: ca. 2 m'],
        ['AOC-Reichweite', 'bis ca. 100 m'],
      ],
      en: [
        ['Server → ToR', '36 × DAC, 100G, 1–3 m (black)'],
        ['BMC → OOB switch', 'Cat6, 1G (blue)'],
        ['Cassette → ToR', 'LC patch cords, single-mode (yellow)'],
        ['DAC reach', '100G: a few meters, 800G: approx. 2 m'],
        ['AOC reach', 'up to approx. 100 m'],
      ],
    },
    diagram: 'rackElevation',
    related: ['rack.tor', 'rack.oob', 'rack.patch', 'mmr.optics', 'srv.nic'],
  },

  // ============================================================ Datenhalle 2
  'h2.scaleOut': {
    title: L(`Scale-out-Netz des KI-Clusters`, `Scale-Out Network of the AI Cluster`),
    subtitle: L(
      `Tausende GPUs rechnen wie ein einziges System – dafür braucht es ein extrem schnelles, verlustfreies Netz.`,
      `Thousands of GPUs compute like one single system – this needs an extremely fast, lossless network.`),
    body: L(
      `Beim Training eines KI-Modells rechnen Tausende **GPUs** (Grafikprozessoren) gemeinsam. Nach jedem Rechenschritt tauschen sie ihre Zwischenergebnisse aus (**All-Reduce**). Wartet auch nur eine GPU auf Daten, warten alle. Das Netz zwischen den GPU-Racks heißt **Scale-out-Netz** oder Backend-Netz.

      Seine Besonderheiten:

      - **Eine Netzwerkkarte pro GPU** mit 400 oder 800 Gbit/s. Ein Rack mit 72 GPUs hat damit bis zu 57,6 Tbit/s nach außen.
      - **Keine Überbuchung**: Anders als in Halle 1 gilt 1 : 1 – nach oben gibt es genauso viel Bandbreite wie nach unten.
      - **Rail-optimiert**: Die Netzwerkkarte von GPU Nr. 1 jedes Servers hängt am Switch „Rail 1“, GPU Nr. 2 an „Rail 2“ usw. GPUs mit gleicher Nummer erreichen sich so über nur einen Switch.
      - **Verlustfrei**: Verlorene Pakete bremsen das Training stark. Man nutzt **InfiniBand** oder **Ethernet mit RoCE** (RDMA over Converged Ethernet). **RDMA** heißt: Daten werden direkt in den Speicher des Zielrechners geschrieben, ohne dass dessen CPU arbeiten muss.

      Die Folge ist eine riesige Menge an Glasfasern und Optiken – oft mehrere Transceiver pro GPU. Neue Technik wie **Co-Packaged Optics** (Optik direkt neben dem Switch-Chip) soll hier viel Strom sparen.

      Daneben gibt es ein normales **Frontend-Netz** für Speicher, Verwaltung und den Zugriff der Nutzer.`,
      `When an AI model is trained, thousands of **GPUs** (graphics processors) compute together. After each computing step they exchange their intermediate results (**all-reduce**). If even one GPU waits for data, all of them wait. The network between the GPU racks is called the **scale-out network** or back-end network.

      What makes it special:

      - **One network card per GPU** with 400 or 800 Gbit/s. A rack with 72 GPUs therefore has up to 57.6 Tbit/s to the outside.
      - **No oversubscription**: unlike Hall 1, the ratio is 1:1 – there is as much bandwidth upwards as downwards.
      - **Rail-optimized**: the network card of GPU no. 1 in every server connects to switch "rail 1", GPU no. 2 to "rail 2", and so on. GPUs with the same number reach each other through just one switch.
      - **Lossless**: lost packets slow training down badly. **InfiniBand** or **Ethernet with RoCE** (RDMA over Converged Ethernet) is used. **RDMA** means: data is written directly into the memory of the target computer without its CPU having to work.

      The result is a huge amount of fiber and optics – often several transceivers per GPU. New technology such as **co-packaged optics** (optics right next to the switch chip) is meant to save a lot of power here.

      In addition there is a normal **front-end network** for storage, management and user access.`),
    facts: {
      de: [
        ['Pro GPU', '1 Netzwerkkarte, 400–800 Gbit/s'],
        ['Überbuchung', '1 : 1 (nicht blockierend)'],
        ['Topologie', 'rail-optimiertes Leaf-Spine-Netz'],
        ['Technik', 'InfiniBand oder Ethernet mit RoCE (RDMA)'],
        ['Medium', 'Singlemode-Glasfaser, 400G/800G-Optiken'],
      ],
      en: [
        ['Per GPU', '1 network card, 400–800 Gbit/s'],
        ['Oversubscription', '1:1 (non-blocking)'],
        ['Topology', 'rail-optimized leaf-spine network'],
        ['Technology', 'InfiniBand or Ethernet with RoCE (RDMA)'],
        ['Medium', 'single-mode fiber, 400G/800G optics'],
      ],
    },
    diagram: 'leafSpine',
    related: ['h2.nvlink', 'h1.leafSpine', 'h2.overview', 'h2.gpuRack', 'core.superSpine'],
  },

  'h2.nvlink': {
    title: L(`NVLink-Spine – Scale-up im Rack`, `NVLink Spine – Scale-Up in the Rack`),
    subtitle: L(
      `Tausende Kupferkabel machen aus 72 GPUs einen einzigen riesigen Beschleuniger.`,
      `Thousands of copper cables turn 72 GPUs into one giant accelerator.`),
    body: L(
      `Auf der Rückseite dieses GPU-Racks siehst du die **NVLink-Spine**: ein dichtes Bündel aus über 5.000 Kupferkabeln. Sie verbindet die GPUs des Racks über **NVLink-Switches** miteinander – jede GPU mit jeder anderen.

      Das nennt man **Scale-up**: Statt viele einzelne Rechner zu vernetzen, wird das ganze Rack zu einem großen Rechner. Bei einem System wie NVIDIA GB200 oder GB300 NVL72 bilden **72 GPUs** eine gemeinsame **NVLink-Domäne**:

      - **1,8 TB/s** pro GPU (NVLink der 5. Generation, beide Richtungen zusammen) – pro Richtung rund neunmal so viel wie die 800-Gbit/s-Netzwerkkarte derselben GPU.
      - **130 TB/s** Gesamtbandbreite im Rack.
      - Die GPUs können auf den Speicher der anderen zugreifen, fast als wäre es ihr eigener.

      Warum Kupfer und nicht Glasfaser? Innerhalb eines Racks sind die Wege kurz (höchstens 1–2 m). Kupfer braucht dort keine Optiken – laut Hersteller spart das rund 20 kW pro Rack und senkt die Kosten.

      Zum Vergleich mit dem Netzwerk, das du kennst:

      - **Scale-up** (NVLink): innerhalb des Racks, extrem schnell, aber auf eine Domäne begrenzt.
      - **Scale-out** (InfiniBand/Ethernet): zwischen den Racks, skaliert auf Zehntausende GPUs.

      Offene Alternativen zu NVLink sind z. B. **UALink** und Ethernet-basierte Scale-up-Netze.`,
      `On the back of this GPU rack you can see the **NVLink spine**: a dense bundle of more than 5,000 copper cables. Through **NVLink switches** it connects the GPUs of the rack with each other – every GPU with every other one.

      This is called **scale-up**: instead of networking many individual computers, the whole rack becomes one big computer. In a system like the NVIDIA GB200 or GB300 NVL72, **72 GPUs** form a shared **NVLink domain**:

      - **1.8 TB/s** per GPU (fifth-generation NVLink, both directions combined) – per direction about nine times as much as the same GPU's 800 Gbit/s network card.
      - **130 TB/s** total bandwidth in the rack.
      - The GPUs can access each other's memory almost as if it were their own.

      Why copper and not fiber? Inside a rack the distances are short (1–2 m at most). Copper needs no optics there – according to the manufacturer this saves about 20 kW per rack and lowers costs.

      Compared with the network you know:

      - **Scale-up** (NVLink): inside the rack, extremely fast, but limited to one domain.
      - **Scale-out** (InfiniBand/Ethernet): between racks, scales to tens of thousands of GPUs.

      Open alternatives to NVLink include **UALink** and Ethernet-based scale-up networks.`),
    facts: {
      de: [
        ['Scale-up-Domäne', '72 GPUs (z. B. GB200/GB300 NVL72)'],
        ['Bandbreite pro GPU', '1,8 TB/s (NVLink 5, beide Richtungen)'],
        ['Gesamt im Rack', '130 TB/s'],
        ['Verkabelung', 'über 5.000 Kupferkabel, keine Optiken'],
        ['Alternativen', 'UALink, Ethernet-Scale-up'],
      ],
      en: [
        ['Scale-up domain', '72 GPUs (e.g. GB200/GB300 NVL72)'],
        ['Bandwidth per GPU', '1.8 TB/s (NVLink 5, both directions)'],
        ['Total in the rack', '130 TB/s'],
        ['Cabling', 'more than 5,000 copper cables, no optics'],
        ['Alternatives', 'UALink, Ethernet scale-up'],
      ],
    },
    related: ['h2.scaleOut', 'h2.gpuRack', 'h2.overview', 'h2.coldPlate'],
  },
};

// -----------------------------------------------------------------------------
// Tour-Stationen (Positionen setzt der Lead in tourStations.js)
// -----------------------------------------------------------------------------
const tour = {
  fiberRoute: {
    title: L(`Station: Der Weg der Glasfaser`, `Stop: The Fiber Route`),
    text: L(
      `Du stehst am Kabelschacht West. Hier beginnt für unser Rechenzentrum das Internet. Die Netzbetreiber, die Carrier, bringen ihre Glasfaserkabel unter der Straße bis zu diesem Schacht. Im Röntgenblick siehst du, wie die Kabel in Schutzrohren etwa einen Meter tief zum Gebäude laufen. In einem einzigen Kabel stecken bis zu 6.912 Fasern, jede etwa so dünn wie ein Haar. Über jedes Faserpaar können viele Terabit pro Sekunde fließen. Im Schacht liegen Kabelreserven in großen Schlaufen: Wird ein Kabel beschädigt, haben die Techniker genug Länge für einen neuen Spleiß. Wichtig ist: Dies ist nur einer von zwei Wegen. Ein zweiter Schacht liegt im Süden des Gebäudes – mit anderen Carriern und einer völlig getrennten Trasse. Denn die häufigste Ursache für Glasfaserausfälle ist ein Bagger.`,
      `You are standing at the west manhole. This is where the internet begins for our data center. The network operators, the carriers, bring their fiber cables under the road to this manhole. In X-ray view you can see the cables running in protective ducts about one meter deep towards the building. A single cable holds up to 6,912 fibers, each about as thin as a hair. Many terabits per second can flow over each fiber pair. Inside the manhole, spare cable lies in large loops: if a cable is damaged, the technicians have enough length for a new splice. Important: this is only one of two paths. A second manhole lies south of the building – with other carriers and a completely separate route. After all, the most common cause of fiber outages is an excavator.`),
    task: L(
      `Schalte den Röntgenblick ein und verfolge die Rohre bis zur Gebäudewand. Wie viele Rohre zählst du? Überlege: Warum verlegt man mehr Rohre, als heute gebraucht werden?`,
      `Switch on the X-ray view and follow the ducts to the building wall. How many ducts do you count? Think about it: why are more ducts laid than are needed today?`),
  },

  mmr: {
    title: L(`Station: Meet-Me-Room`, `Stop: Meet-Me Room`),
    text: L(
      `Willkommen im Meet-Me-Room A. Hier treffen sich die Netze der Carrier und das Netz des Rechenzentrums. An der Westwand steigen die Kabel aus dem Boden. Im Spleißschrank werden die Außenkabel Faser für Faser mit brandsicheren Innenkabeln verschweißt – mit einem Lichtbogen und nur 0,02 bis 0,05 dB Verlust. Danach endet jede Faser im ODF, dem optischen Verteiler, an einem nummerierten Port. Ab hier gilt: Ordnung ist alles. Jeder Port, jedes Kabel und jede Messung wird dokumentiert. Im OSI-Modell bist du hier auf Schicht 1, der Bitübertragungsschicht: Es geht um Licht, Fasern und Stecker. Von IP-Adressen weiß hier noch niemand etwas. Am anderen Ende des Gebäudes gibt es einen zweiten Meet-Me-Room. So bleibt das Rechenzentrum online, selbst wenn dieser Raum komplett ausfällt.`,
      `Welcome to Meet-Me Room A. This is where the carriers' networks meet the data center's network. At the west wall the cables rise out of the floor. In the splice cabinet the outdoor cables are welded fiber by fiber to fire-safe indoor cables – with an electric arc and only 0.02 to 0.05 dB of loss. After that, every fiber ends at a numbered port in the ODF, the optical distribution frame. From here on, order is everything. Every port, every cable and every measurement is documented. In the OSI model you are on layer 1, the physical layer: it is all about light, fibers and connectors. Nobody here knows anything about IP addresses yet. There is a second meet-me room at the other end of the building. That way the data center stays online even if this room fails completely.`),
    task: L(
      `Verfolge den Weg einer Faser: Finde die Einführung im Boden, den Spleißschrank und das ODF. Lies an einem ODF-Feld die Beschriftung ab: Welche Angaben braucht man, um eine einzelne Faser eindeutig zu finden?`,
      `Follow the path of a fiber: find the entry in the floor, the splice cabinet and the ODF. Read the labels on an ODF panel: what information do you need to identify one single fiber without any doubt?`),
  },

  crossConnect: {
    title: L(`Station: Cross-Connect, Carrier und DWDM`, `Stop: Cross-Connects, Carriers and DWDM`),
    text: L(
      `Hier wird aus einer Faser eine Verbindung. Ein Cross-Connect ist ein einzelnes, bestelltes Patchkabel zwischen dem Port eines Carriers und dem Port des Rechenzentrums. Der Carrier schickt dazu ein Dokument, die LOA, mit dem genauen Port. Ein Techniker steckt, misst und dokumentiert. Hinter den Gittern stehen die Käfige der Carrier mit ihren eigenen Geräten. Der Übergabepunkt legt fest, wo ihre Verantwortung endet. Die Racks des Betreibers daneben gehören zum DWDM-System. Es schickt viele Lichtfarben gleichzeitig durch ein Faserpaar, und jede Farbe ist ein eigener Kanal mit 400 oder 800 Gbit/s. So ist dieses Gebäude mit den anderen Gebäuden des Campus und mit weiteren Verfügbarkeitszonen verbunden. Licht braucht in der Faser etwa 5 Mikrosekunden pro Kilometer. Deshalb liegen diese Standorte meist nur einige Dutzend Kilometer auseinander.`,
      `This is where a fiber becomes a connection. A cross-connect is a single, ordered patch cord between a carrier's port and the data center's port. For this, the carrier sends a document, the LOA, naming the exact port. A technician plugs it in, measures and documents it. Behind the mesh are the carriers' cages with their own equipment. The demarcation point defines where their responsibility ends. The operator's racks next to them belong to the DWDM system. It sends many colors of light through one fiber pair at the same time, and each color is a separate channel with 400 or 800 Gbit/s. This connects the building to the other buildings on the campus and to further availability zones. Light needs about 5 microseconds per kilometer in fiber. That is why these sites are usually only a few dozen kilometers apart.`),
    task: L(
      `Finde die Carrier-Käfige: Wie viele verschiedene Carrier sind in diesem Raum vertreten? Rechne: Wie viele Tbit/s überträgt ein Faserpaar mit 64 Kanälen zu je 400 Gbit/s?`,
      `Find the carrier cages: how many different carriers are present in this room? Calculate: how many Tbit/s does one fiber pair with 64 channels of 400 Gbit/s each carry?`),
  },

  edge: {
    title: L(`Station: Edge-Router und BGP`, `Stop: Edge Routers and BGP`),
    text: L(
      `Du bist im Kernnetzraum, vor den beiden Edge-Routern. Hier wird aus Licht zum ersten Mal Routing: Die Router lesen IP-Adressen und entscheiden über den Weg jedes Pakets. Dafür sprechen sie BGP, das Routingprotokoll zwischen den Netzen des Internets. Über BGP kündigt das Rechenzentrum an: Diese IP-Adressen erreichst du bei mir. Umgekehrt lernen die Router die Wege zu rund einer Million IPv4-Netzen weltweit. Verbindungen gibt es auf zwei Arten: Transit, also bezahlter Zugang zum ganzen Internet, und Peering, der direkte Austausch mit anderen Netzen, zum Beispiel am Internetknoten DE-CIX in Frankfurt. Unsere Dienste nutzen Anycast: Dieselbe IP-Adresse wird von vielen Standorten angekündigt, und jeder Nutzer landet automatisch beim nächstgelegenen. Jeder der beiden Router hat Leitungen aus beiden Meet-Me-Rooms. Fällt einer aus, übernimmt der andere.`,
      `You are in the core network room, in front of the two edge routers. This is where light becomes routing for the first time: the routers read IP addresses and decide the path of every packet. To do this they speak BGP, the routing protocol between the networks of the internet. Through BGP the data center announces: you can reach these IP addresses through me. In return, the routers learn the paths to about one million IPv4 networks worldwide. There are two kinds of connections: transit, which is paid access to the whole internet, and peering, the direct exchange with other networks, for example at the DE-CIX internet exchange in Frankfurt. Our services use anycast: the same IP address is announced from many locations, and each user automatically lands at the nearest one. Each of the two routers has circuits from both meet-me rooms. If one fails, the other takes over.`),
    task: L(
      `Vergleiche mit deinem Heimnetz: Dein Router kennt im Grunde nur eine Default-Route ins Internet. Wie viele Routen kennt ein Edge-Router hier ungefähr – und warum braucht er so viele?`,
      `Compare this with your home network: your router basically knows only one default route to the internet. Roughly how many routes does an edge router here know – and why does it need so many?`),
  },

  firewallLb: {
    title: L(`Station: Schutz und Lastverteilung`, `Stop: Protection and Load Balancing`),
    text: L(
      `Bevor eine Anfrage einen Server erreicht, muss sie zwei Hürden nehmen. Zuerst die Sicherheitssysteme: Der DDoS-Schutz erkennt Angriffe, bei denen Botnetze aus Tausenden Geräten ein Ziel überfluten, und verwirft die Angriffspakete. Firewalls prüfen nach Regeln, welche Verbindungen erlaubt sind, und trennen das Netz in Zonen. Danach kommen die L4-Load-Balancer. Sie sind keine Spezialgeräte, sondern normale Server mit spezieller Software. Alle kündigen dieselbe virtuelle IP-Adresse an, und der Router verteilt die Verbindungen per ECMP gleichmäßig auf sie. Jeder Load-Balancer wählt dann per konsistentem Hashing einen Zielserver aus – immer denselben für dieselbe Verbindung. Health Checks prüfen ständig, ob die Ziele gesund sind. Die Antwort des Servers nimmt später eine Abkürzung: Sie geht direkt zum Nutzer zurück, am Load-Balancer vorbei. Das nennt man Direct Server Return.`,
      `Before a request reaches a server, it has to pass two hurdles. First the security systems: the DDoS protection detects attacks in which botnets of thousands of devices flood a target, and drops the attack packets. Firewalls check against rules which connections are allowed, and divide the network into zones. Then come the L4 load balancers. They are not special appliances but normal servers with special software. All of them announce the same virtual IP address, and the router spreads the connections evenly across them using ECMP. Each load balancer then picks a target server by consistent hashing – always the same one for the same connection. Health checks constantly verify that the targets are healthy. Later, the server's response takes a shortcut: it goes straight back to the user, bypassing the load balancer. This is called direct server return.`),
    task: L(
      `Ordne die Geräte den OSI-Schichten zu: Auf welchen Schichten arbeitet eine Firewall mit ACLs, auf welcher ein L4-Load-Balancer? Überlege: Was passiert mit einer laufenden Verbindung, wenn ein Load-Balancer ausfällt?`,
      `Match the devices to OSI layers: on which layers does a firewall with ACLs work, and on which layer an L4 load balancer? Think about it: what happens to a running connection if one load balancer fails?`),
  },

  coreFabric: {
    title: L(`Station: Netzkern, Doppelboden und Notfallnetz`, `Stop: Network Core, Raised Floor and Emergency Network`),
    text: L(
      `Hier stehen die vier Super-Spine-Switches, der Kern des Rechenzentrumsnetzes. Sie verbinden die Spines beider Datenhallen, die Edge-Router und die Load-Balancer. Jede Verbindung läuft mit 400 oder 800 Gbit/s über Glasfaser, und zwischen zwei Punkten gibt es immer mehrere gleich gute Wege. Fällt ein Super-Spine aus, fehlt nur ein Viertel der Kapazität. Unter deinen Füßen liegt ein klassischer Doppelboden mit 60 cm Hohlraum. Das Klimagerät bläst kalte Luft hinein, die durch Lochplatten vor den Racks wieder austritt. In den modernen Datenhallen gibt es so etwas nicht mehr – dort laufen alle Kabel oben. Achte auch auf die unscheinbaren Racks mit den Konsolenservern: Sie bilden das Out-of-Band-Netz. Wenn das Hauptnetz ausfällt, kommen die Techniker darüber trotzdem an jedes Gerät. Daneben liefert ein Zeitserver per GPS und PTP die exakte Uhrzeit.`,
      `Here stand the four super-spine switches, the core of the data center network. They connect the spines of both data halls, the edge routers and the load balancers. Every link runs at 400 or 800 Gbit/s over fiber, and there are always several equally good paths between two points. If one super-spine fails, only a quarter of the capacity is lost. Under your feet lies a classic raised floor with a 60 cm void. The air conditioning unit blows cold air into it, which comes out again through perforated tiles in front of the racks. The modern data halls no longer have this – there, all cables run overhead. Also look at the inconspicuous racks with the console servers: they form the out-of-band network. If the main network fails, the technicians can still reach every device through it. Next to them, a time server provides the exact time via GPS and PTP.`),
    task: L(
      `Schau unter eine geöffnete Bodenplatte: Was liegt im Hohlraum – Kabel, Luft oder beides? Finde den Konsolenserver und überlege, warum er nicht über das normale Netz angeschlossen ist.`,
      `Look under an open floor tile: what is in the void – cables, air or both? Find the console server and think about why it is not connected through the normal network.`),
  },

  networkRow: {
    title: L(`Station: Netzwerkreihe und Leaf-Spine`, `Stop: Network Row and Leaf-Spine`),
    text: L(
      `Du stehst in Datenhalle 1 vor der Netzwerkreihe an der Nordwand. Die acht großen Chassis sind die Spine-Switches dieser Halle. Jedes Rack hat oben einen eigenen Switch, den Leaf. Jeder Leaf ist mit jedem der acht Spines verbunden, mit je 400 Gbit/s. Daraus ergibt sich eine einfache Regel: Zwischen zwei Servern in verschiedenen Racks liegen immer genau drei Switches – Leaf, Spine, Leaf. Welcher Spine benutzt wird, entscheidet ein Hash über Adressen und Ports. So verteilt sich der Verkehr gleichmäßig auf acht Wege. Anders als im Firmennetz gibt es kein Spanning Tree und keine blockierten Leitungen. Alles ist geroutet, alle Leitungen arbeiten gleichzeitig. Über dir verlaufen die gelben Glasfaserrinnen. Sie bringen die Fasern von den Patchgestellen hier zu allen 384 Rackpositionen der Halle.`,
      `You are in Data Hall 1, in front of the network row at the north wall. The eight large chassis are the spine switches of this hall. Every rack has its own switch at the top, the leaf. Every leaf is connected to each of the eight spines, at 400 Gbit/s each. This leads to a simple rule: between two servers in different racks there are always exactly three switches – leaf, spine, leaf. Which spine is used is decided by a hash over addresses and ports. This spreads traffic evenly over eight paths. Unlike in an enterprise network, there is no spanning tree and there are no blocked links. Everything is routed, and all links work at the same time. Above you run the yellow fiber trays. They carry the fibers from the patch frames here to all 384 rack positions in the hall.`),
    task: L(
      `Zähle die Spine-Switches. Rechne: Wie viele 400G-Verbindungen braucht ein Spine, wenn alle 384 Rackpositionen belegt sind? Und wie viel Prozent der Kapazität bleiben, wenn ein Spine ausfällt?`,
      `Count the spine switches. Calculate: how many 400G links does one spine need if all 384 rack positions are occupied? And what percentage of the capacity remains if one spine fails?`),
  },

  torCabling: {
    title: L(`Station: ToR-Switch und Verkabelung im Rack`, `Stop: ToR Switch and In-Rack Cabling`),
    text: L(
      `Schau dir den oberen Teil dieses Racks genau an. Ganz oben endet der gelbe MPO-Trunk aus der Netzwerkreihe in einer Kassette. Von dort führen kurze gelbe Patchkabel zu den acht Uplinks des ToR-Switches – je einer pro Spine. Nach unten hat der ToR 48 Ports mit 100 Gbit/s. 36 davon sind mit schwarzen DAC-Kupferkabeln an die 36 Server angeschlossen. Kupfer lohnt sich hier, weil die Wege kurz sind: kein Strom für Optiken, keine Umwandlung, sehr geringe Kosten. Die blauen Kabel gehören zum Management: Sie führen von den Management-Controllern der Server, den BMCs, zum OOB-Switch. Über dieses getrennte Netz lassen sich Server aus der Ferne ein- und ausschalten. Der ToR ist zugleich das Default-Gateway des Racks: Hier endet das IP-Subnetz der Server, und ab hier wird geroutet.`,
      `Take a close look at the top part of this rack. At the very top, the yellow MPO trunk from the network row ends in a cassette. From there, short yellow patch cords lead to the eight uplinks of the ToR switch – one per spine. Downwards, the ToR has 48 ports at 100 Gbit/s. 36 of them are connected to the 36 servers with black DAC copper cables. Copper pays off here because the distances are short: no power for optics, no conversion, very low cost. The blue cables belong to management: they run from the servers' management controllers, the BMCs, to the OOB switch. Through this separate network, servers can be switched on and off remotely. The ToR is also the rack's default gateway: the servers' IP subnet ends here, and from here on traffic is routed.`),
    task: L(
      `Berechne die Überbuchung des ToR-Switches: 48 × 100 Gbit/s nach unten, 8 × 400 Gbit/s nach oben. Wie ändert sich das Ergebnis, wenn nur die 36 belegten Ports zählen? Finde außerdem je ein Kabel jeder Farbe und nenne seine Aufgabe.`,
      `Calculate the oversubscription of the ToR switch: 48 × 100 Gbit/s down, 8 × 400 Gbit/s up. How does the result change if only the 36 occupied ports count? Also find one cable of each color and name its job.`),
  },

  packetJourney: {
    title: L(`Station: Die Reise eines Datenpakets`, `Stop: The Journey of a Data Packet`),
    text: L(
      `Folge einer einzigen HTTPS-Anfrage. Dein Browser fragt per DNS nach der Adresse des Dienstes und erhält eine Anycast-IP. BGP leitet die Pakete über die Glasfaser eines Carriers zu uns: durch den Schacht West in den Meet-Me-Room, über Spleiß, ODF und Cross-Connect zum Edge-Router. Dort entscheidet BGP über den Weg. DDoS-Schutz und Firewall filtern. Ein L4-Load-Balancer, per ECMP ausgewählt, bestimmt per konsistentem Hashing den Frontend-Server. Über Super-Spine, Spine und ToR erreicht das Paket den L7-Proxy in Halle 1. Er beendet die TLS-Verschlüsselung, liest die HTTP-Anfrage und gibt sie an einen Anwendungsserver weiter. Der holt Daten aus dem Speichersystem. Die Antwort fließt zurück zum Proxy – und von dort direkt zum Edge, am Load-Balancer vorbei (Direct Server Return). Im Rechenzentrum selbst dauert das oft nur wenige Millisekunden.`,
      `Follow one single HTTPS request. Your browser asks DNS for the address of the service and receives an anycast IP. BGP guides the packets over a carrier's fiber to us: through the west manhole into the meet-me room, via splice, ODF and cross-connect to the edge router. There, BGP decides the path. DDoS protection and the firewall filter the traffic. An L4 load balancer, chosen by ECMP, picks the frontend server by consistent hashing. Via super-spine, spine and ToR the packet reaches the L7 proxy in Hall 1. It terminates the TLS encryption, reads the HTTP request and passes it on to an application server. That server fetches data from the storage system. The response flows back to the proxy – and from there straight to the edge, bypassing the load balancer (direct server return). Inside the data center all this often takes only a few milliseconds.`),
    task: L(
      `Starte die Simulation und notiere für jede Station die OSI-Schicht, auf der dort gearbeitet wird. An welcher Stelle wird die Verschlüsselung aufgehoben – und warum gerade dort?`,
      `Start the simulation and write down for each stop the OSI layer on which work is done there. At which point is the encryption removed – and why exactly there?`),
    // Optional: kurze Bildunterschriften für die Paket-Simulation (Reihenfolge = Weg des Pakets).
    // anchor = passender Name aus layout.ANCHORS (falls vorhanden).
    steps: [
      { id: 'dns', ...L(
        `DNS: Dein Browser fragt nach der IP-Adresse des Dienstes. Die Antwort ist eine Anycast-Adresse, z. B. 203.0.113.10.`,
        `DNS: your browser asks for the IP address of the service. The answer is an anycast address, e.g. 203.0.113.10.`) },
      { id: 'anycast', ...L(
        `Anycast + BGP: Viele Standorte kündigen dieselbe Adresse an. Das Internet leitet dein Paket zum nächstgelegenen – zu uns.`,
        `Anycast + BGP: many sites announce the same address. The internet routes your packet to the nearest one – to us.`) },
      { id: 'carrier', anchor: 'fiber.manholeW', ...L(
        `Carrier-Glasfaser: Als Lichtimpulse erreicht das Paket den Kabelschacht West.`,
        `Carrier fiber: as pulses of light, the packet reaches the west manhole.`) },
      { id: 'entry', anchor: 'fiber.entryA', ...L(
        `Gebäudeeinführung: Die Faser kommt gas- und wasserdicht in den Meet-Me-Room A.`,
        `Building entry: the fiber enters Meet-Me Room A, sealed against gas and water.`) },
      { id: 'splice', anchor: 'fiber.spliceA', ...L(
        `Spleiß: Das Außenkabel geht in ein Innenkabel über – Verlust nur ca. 0,02–0,05 dB.`,
        `Splice: the outdoor cable continues as an indoor cable – loss only about 0.02–0.05 dB.`) },
      { id: 'odf', anchor: 'fiber.odfA', ...L(
        `ODF: Die Faser endet an einem nummerierten Port.`,
        `ODF: the fiber ends at a numbered port.`) },
      { id: 'xcon', anchor: 'fiber.xconA', ...L(
        `Cross-Connect: Ein Patchkabel verbindet den Carrier mit unserem Netz.`,
        `Cross-connect: a patch cord connects the carrier to our network.`) },
      { id: 'edge', anchor: 'net.edge', ...L(
        `Edge-Router: Aus Licht wird wieder ein Paket. BGP bestimmt den Weg (Schicht 3).`,
        `Edge router: the light becomes a packet again. BGP determines the path (layer 3).`) },
      { id: 'security', anchor: 'net.firewall', ...L(
        `DDoS-Schutz und Firewall: Angriffe werden verworfen, erlaubter Verkehr darf passieren.`,
        `DDoS protection and firewall: attacks are dropped, permitted traffic may pass.`) },
      { id: 'lb', anchor: 'net.lb', ...L(
        `L4-Load-Balancer: per ECMP ausgewählt. Konsistentes Hashing bestimmt den Frontend-Server (Schicht 4).`,
        `L4 load balancer: selected by ECMP. Consistent hashing picks the frontend server (layer 4).`) },
      { id: 'superSpine', anchor: 'net.superSpine', ...L(
        `Super-Spine: der Kern des Netzes – einer von mehreren gleich guten Wegen.`,
        `Super-spine: the core of the network – one of several equally good paths.`) },
      { id: 'spine', anchor: 'net.h1Spine', ...L(
        `Spine in Halle 1: einer von acht Wegen zum Ziel-Rack.`,
        `Spine in Hall 1: one of eight paths to the destination rack.`) },
      { id: 'tor', anchor: 'net.h1Tor', ...L(
        `ToR-Switch: das Gateway des Racks, der letzte Router vor dem Server.`,
        `ToR switch: the rack's gateway, the last router before the server.`) },
      { id: 'proxy', anchor: 'net.h1Proxy', ...L(
        `L7-Proxy: TLS wird entschlüsselt, die HTTP-Anfrage gelesen und an den passenden Dienst weitergeleitet (Schicht 7).`,
        `L7 proxy: TLS is decrypted, the HTTP request is read and forwarded to the right service (layer 7).`) },
      { id: 'app', anchor: 'net.h1Server', ...L(
        `Anwendungsserver: verarbeitet die Anfrage und erzeugt die Antwort.`,
        `Application server: processes the request and creates the response.`) },
      { id: 'storage', anchor: 'net.h1Storage', ...L(
        `Speicher: liefert die angefragten Daten aus dem Storage-System.`,
        `Storage: delivers the requested data from the storage system.`) },
      { id: 'return', anchor: 'net.edge', ...L(
        `Rückweg: Proxy → Spine → Super-Spine → Edge → Internet. Der L4-Load-Balancer wird übersprungen (Direct Server Return).`,
        `Return path: proxy → spine → super-spine → edge → internet. The L4 load balancer is skipped (direct server return).`) },
    ],
  },
};

// -----------------------------------------------------------------------------
// Quiz (correct = Index der richtigen Antwort, 0-basiert)
// -----------------------------------------------------------------------------
const quiz = [
  {
    id: 'net1',
    q: L(`Wozu dient ein Meet-Me-Room (MMR)?`, `What is a meet-me room (MMR) used for?`),
    options: {
      de: [
        `Dort treffen sich Kunden mit dem Betreiber zu Besprechungen.`,
        `Dort treffen sich die Glasfasernetze der Carrier und das Netz des Rechenzentrums physisch.`,
        `Dort laufen die Server, auf denen die Webseiten der Kunden liegen.`,
        `Dort wird der Strom des Netzbetreibers übernommen und verteilt.`,
      ],
      en: [
        `Customers meet the operator there for meetings.`,
        `This is where the carriers' fiber networks and the data center's network meet physically.`,
        `This is where the servers hosting the customers' websites run.`,
        `This is where power from the grid operator is taken over and distributed.`,
      ],
    },
    correct: 1,
    explain: L(
      `Im MMR werden die Leitungen der Netzbetreiber (Carrier) über Spleiß, ODF und Cross-Connect mit dem Netz des Rechenzentrums verbunden. Er ist carrier-neutral – und doppelt vorhanden (MMR A und B).`,
      `In the MMR, the circuits of the network operators (carriers) are connected to the data center's network via splice, ODF and cross-connect. It is carrier-neutral – and exists twice (MMR A and B).`),
  },
  {
    id: 'net2',
    q: L(
      `Warum führen zwei Glasfasertrassen über getrennte Schächte in zwei verschiedene Meet-Me-Rooms?`,
      `Why do two fiber routes run through separate manholes into two different meet-me rooms?`),
    options: {
      de: [
        `Damit doppelt so viele Daten übertragen werden können.`,
        `Damit Hin- und Rückrichtung auf getrennten Wegen laufen.`,
        `Damit ein einzelnes Ereignis – z. B. ein Bagger oder ein Brand – nicht beide Wege gleichzeitig unterbricht.`,
        `Weil jeder Carrier gesetzlich einen eigenen Raum braucht.`,
      ],
      en: [
        `So that twice as much data can be transmitted.`,
        `So that the outgoing and return directions run on separate paths.`,
        `So that a single event – e.g. an excavator or a fire – cannot interrupt both paths at the same time.`,
        `Because every carrier needs its own room by law.`,
      ],
    },
    correct: 2,
    explain: L(
      `Redundanz hilft nur, wenn die Wege unabhängig sind (Trassendiversität). Leitungen mit gemeinsamem Risiko – gleicher Graben, gleiches Rohr – würden zusammen ausfallen. Die häufigste Ursache für Faserausfälle sind Tiefbauarbeiten.`,
      `Redundancy only helps if the paths are independent (route diversity). Links with a shared risk – the same trench, the same duct – would fail together. The most common cause of fiber outages is construction work.`),
  },
  {
    id: 'net3',
    q: L(`Was macht ein DWDM-System?`, `What does a DWDM system do?`),
    options: {
      de: [
        `Es überträgt viele Wellenlängen (Lichtfarben) gleichzeitig über ein Faserpaar – jede als eigenen Kanal.`,
        `Es wandelt Lichtsignale in Funksignale für die Verbindung zwischen Gebäuden um.`,
        `Es verteilt eingehende HTTP-Anfragen auf mehrere Webserver.`,
        `Es bündelt mehrere Glasfaserkabel zu einem dickeren Kabel.`,
      ],
      en: [
        `It transmits many wavelengths (colors of light) at the same time over one fiber pair – each as a separate channel.`,
        `It converts light signals into radio signals for links between buildings.`,
        `It distributes incoming HTTP requests across several web servers.`,
        `It bundles several fiber cables into one thicker cable.`,
      ],
    },
    correct: 0,
    explain: L(
      `Dense Wavelength Division Multiplexing nutzt viele Wellenlängen im C-Band um 1.550 nm. Beispiel: 64 Kanäle × 400 Gbit/s = 25,6 Tbit/s über ein Faserpaar. So verbindet der Betreiber Gebäude und Verfügbarkeitszonen (DCI).`,
      `Dense wavelength division multiplexing uses many wavelengths in the C-band around 1,550 nm. Example: 64 channels × 400 Gbit/s = 25.6 Tbit/s over one fiber pair. This is how the operator connects buildings and availability zones (DCI).`),
  },
  {
    id: 'net4',
    q: L(`Was bedeutet Anycast?`, `What does anycast mean?`),
    options: {
      de: [
        `Ein Paket wird an alle Geräte im Netz gleichzeitig geschickt.`,
        `Ein Server hat mehrere IP-Adressen für verschiedene Dienste.`,
        `Die IP-Adresse wird bei jedem Verbindungsaufbau per DHCP neu vergeben.`,
        `Dieselbe IP-Adresse wird von mehreren Standorten per BGP angekündigt; jeder Nutzer erreicht den aus Routing-Sicht nächstgelegenen.`,
      ],
      en: [
        `A packet is sent to all devices in the network at the same time.`,
        `A server has several IP addresses for different services.`,
        `The IP address is reassigned via DHCP with every new connection.`,
        `The same IP address is announced from several sites via BGP; each user reaches the one nearest in routing terms.`,
      ],
    },
    correct: 3,
    explain: L(
      `Bei Anycast teilen sich viele Standorte eine IP-Adresse. BGP wählt für jeden Nutzer den kürzesten Weg. Das senkt die Latenz und verteilt auch DDoS-Angriffe auf viele Standorte. Die erste Antwort beschreibt Broadcast.`,
      `With anycast, many sites share one IP address. BGP chooses the shortest path for each user. This lowers latency and also spreads DDoS attacks across many sites. The first answer describes broadcast.`),
  },
  {
    id: 'net5',
    q: L(
      `Ein ToR-Switch hat 48 × 100 Gbit/s zu den Servern und 8 × 400 Gbit/s zu den Spines. Wie groß ist die Überbuchung (Oversubscription)?`,
      `A ToR switch has 48 × 100 Gbit/s to the servers and 8 × 400 Gbit/s to the spines. What is the oversubscription?`),
    options: {
      de: [`1 : 1`, `1,5 : 1`, `2 : 1`, `6 : 1`],
      en: [`1:1`, `1.5:1`, `2:1`, `6:1`],
    },
    correct: 1,
    explain: L(
      `Unten: 48 × 100 Gbit/s = 4,8 Tbit/s. Oben: 8 × 400 Gbit/s = 3,2 Tbit/s. 4,8 : 3,2 = 1,5 : 1. Würden alle Server gleichzeitig mit voller Leistung aus dem Rack senden, reichten die Uplinks nicht ganz – in der Praxis passiert das selten. (6 : 1 erhält man, wenn man Portanzahlen statt Bandbreiten vergleicht.)`,
      `Down: 48 × 100 Gbit/s = 4.8 Tbit/s. Up: 8 × 400 Gbit/s = 3.2 Tbit/s. 4.8 : 3.2 = 1.5:1. If all servers sent at full speed out of the rack at the same time, the uplinks would not quite suffice – in practice this rarely happens. (You get 6:1 if you compare port counts instead of bandwidth.)`),
  },
  {
    id: 'net6',
    q: L(
      `In Halle 1 ist jeder Leaf mit allen 8 Spines verbunden. Was passiert, wenn ein Spine ausfällt?`,
      `In Hall 1 every leaf is connected to all 8 spines. What happens if one spine fails?`),
    options: {
      de: [
        `Alle Racks verlieren die Verbindung, bis der Spine ersetzt ist.`,
        `Spanning Tree aktiviert nach etwa 30 Sekunden eine Ersatzleitung.`,
        `ECMP verteilt den Verkehr auf die 7 übrigen Spines; es fehlen 12,5 % der Kapazität.`,
        `Nur die Racks direkt neben dem Spine sind betroffen.`,
      ],
      en: [
        `All racks lose their connection until the spine is replaced.`,
        `Spanning tree activates a backup link after about 30 seconds.`,
        `ECMP spreads the traffic across the remaining 7 spines; 12.5% of the capacity is lost.`,
        `Only the racks right next to the spine are affected.`,
      ],
    },
    correct: 2,
    explain: L(
      `Jeder Leaf hat 8 gleichwertige Wege (ECMP). Fällt einer weg, erkennt das Routing (z. B. BGP) das in Sekundenbruchteilen bis wenigen Sekunden, und der Verkehr läuft über die übrigen 7 Spines. Spanning Tree gibt es im gerouteten Leaf-Spine-Netz nicht.`,
      `Each leaf has 8 equal paths (ECMP). If one disappears, routing (e.g. BGP) detects this within fractions of a second to a few seconds, and traffic flows over the remaining 7 spines. There is no spanning tree in a routed leaf-spine network.`),
  },
  {
    id: 'net7',
    q: L(
      `Wo wird die TLS-Verschlüsselung einer HTTPS-Anfrage in unserem Rechenzentrum aufgehoben (terminiert)?`,
      `Where in our data center is the TLS encryption of an HTTPS request removed (terminated)?`),
    options: {
      de: [
        `Im L7-Frontend-Proxy in Halle 1`,
        `Im Edge-Router`,
        `Im L4-Load-Balancer`,
        `Im ODF des Meet-Me-Rooms`,
      ],
      en: [
        `In the L7 frontend proxy in Hall 1`,
        `In the edge router`,
        `In the L4 load balancer`,
        `In the ODF of the meet-me room`,
      ],
    },
    correct: 0,
    explain: L(
      `TLS liegt oberhalb von TCP; zum Entschlüsseln braucht man Zertifikat und privaten Schlüssel. Router (Schicht 3) und L4-Load-Balancer (Schicht 4) leiten die verschlüsselten Pakete nur weiter. Erst der L7-Proxy führt den TLS-Handshake und liest die HTTP-Anfrage.`,
      `TLS sits above TCP; decrypting it needs the certificate and the private key. Routers (layer 3) and L4 load balancers (layer 4) only forward the encrypted packets. Only the L7 proxy performs the TLS handshake and reads the HTTP request.`),
  },
  {
    id: 'net8',
    q: L(`Was bedeutet Direct Server Return (DSR)?`, `What does direct server return (DSR) mean?`),
    options: {
      de: [
        `Der Server schickt fehlerhafte Pakete direkt an den Absender zurück.`,
        `Der Load-Balancer beantwortet Anfragen selbst, ohne einen Server zu fragen.`,
        `Ein Server meldet sich nach einem Neustart direkt beim Load-Balancer zurück.`,
        `Die Antwort des Servers geht am L4-Load-Balancer vorbei direkt Richtung Client.`,
      ],
      en: [
        `The server sends faulty packets straight back to the sender.`,
        `The load balancer answers requests itself without asking a server.`,
        `After a restart, a server reports back directly to the load balancer.`,
        `The server's response bypasses the L4 load balancer and goes directly towards the client.`,
      ],
    },
    correct: 3,
    explain: L(
      `Anfragen sind klein, Antworten (Webseiten, Videos) oft groß. Bei DSR läuft nur der Hinweg über den Load-Balancer; der Server antwortet direkt und nutzt dabei die virtuelle IP (VIP) als Absenderadresse. So braucht die Load-Balancer-Flotte nur einen Bruchteil der Kapazität.`,
      `Requests are small, responses (web pages, videos) are often large. With DSR only the inbound path goes through the load balancer; the server replies directly and uses the virtual IP (VIP) as the source address. This way the load balancer fleet needs only a fraction of the capacity.`),
  },
  {
    id: 'net9',
    q: L(
      `Woran erkennst du eine Singlemode-Glasfaser im Rechenzentrum, und wofür wird sie genutzt?`,
      `How do you recognize single-mode fiber in the data center, and what is it used for?`),
    options: {
      de: [
        `Aqua-farbener Mantel, 50-µm-Kern, nur für Strecken unter 100 m`,
        `Schwarzes Kupferkabel mit festen Steckern, bis ca. 3 m`,
        `Gelber Mantel, 9-µm-Kern, Reichweite von Hunderten Metern bis zu vielen Kilometern`,
        `Blaues Kabel mit RJ45-Stecker für das Management-Netz`,
      ],
      en: [
        `Aqua jacket, 50 µm core, only for distances under 100 m`,
        `Black copper cable with fixed plugs, up to about 3 m`,
        `Yellow jacket, 9 µm core, reach from hundreds of meters to many kilometers`,
        `Blue cable with RJ45 plug for the management network`,
      ],
    },
    correct: 2,
    explain: L(
      `Singlemode (OS2) ist gelb und hat einen sehr dünnen Kern von etwa 9 µm. Laser bei 1.310/1.550 nm erreichen damit viele Kilometer. Aqua = Multimode (50 µm, ca. 100 m bei 100G), schwarz = DAC-Kupfer, blau = Cat6 für das Management.`,
      `Single-mode (OS2) is yellow and has a very thin core of about 9 µm. Lasers at 1,310/1,550 nm reach many kilometers with it. Aqua = multimode (50 µm, about 100 m at 100G), black = DAC copper, blue = Cat6 for management.`),
  },
  {
    id: 'net10',
    q: L(
      `Warum hat ein Rechenzentrum ein separates Out-of-Band-Netz (OOB)?`,
      `Why does a data center have a separate out-of-band (OOB) network?`),
    options: {
      de: [
        `Um Kundendaten schneller zu übertragen.`,
        `Damit Techniker Geräte auch dann erreichen, wenn das Produktionsnetz ausgefallen oder falsch konfiguriert ist.`,
        `Weil BMCs nur mit Glasfaser funktionieren.`,
        `Um das Gäste-WLAN vom Firmennetz zu trennen.`,
      ],
      en: [
        `To transmit customer data faster.`,
        `So that technicians can reach devices even when the production network has failed or is misconfigured.`,
        `Because BMCs only work with fiber.`,
        `To separate the guest Wi-Fi from the company network.`,
      ],
    },
    correct: 1,
    explain: L(
      `Das OOB-Netz ist physisch vom Produktionsnetz getrennt. Über Konsolenserver und BMCs können Techniker Geräte neu starten, Konfigurationen reparieren oder Server neu installieren – auch wenn das Hauptnetz gestört ist.`,
      `The OOB network is physically separated from the production network. Via console servers and BMCs, technicians can restart devices, repair configurations or reinstall servers – even if the main network is down.`),
  },
];

// -----------------------------------------------------------------------------
// Glossar
// -----------------------------------------------------------------------------
const G = (termDe, termEn, defDe, defEn) => ({ term: L(termDe, termEn), def: L(defDe, defEn) });

const glossary = {
  'MMR': G(`MMR (Meet-Me-Room)`, `MMR (meet-me room)`,
    `Raum, in dem die Leitungen der Netzbetreiber (Carrier) physisch mit dem Netz des Rechenzentrums verbunden werden – über Spleißschrank, ODF und Cross-Connects. Aus Redundanzgründen gibt es meist zwei.`,
    `Room where the circuits of the network operators (carriers) are physically connected to the data center's network – via splice cabinet, ODF and cross-connects. For redundancy there are usually two.`),
  'Carrier': G(`Carrier (Netzbetreiber)`, `Carrier`,
    `Unternehmen, das Glasfaserleitungen und Datenverbindungen anbietet, z. B. Internetzugang (Transit), Wellenlängen oder unbeschaltete Fasern (Dark Fiber).`,
    `Company that offers fiber circuits and data connections, e.g. internet access (transit), wavelengths or unlit fibers (dark fiber).`),
  'Cross-Connect': G(`Cross-Connect`, `Cross-connect`,
    `Bestellte und dokumentierte Patchverbindung zwischen zwei Parteien im MMR, z. B. zwischen einem Carrier und dem Rechenzentrumsbetreiber. Grundlage ist die LOA/CFA des Carriers.`,
    `Ordered and documented patch connection between two parties in the MMR, e.g. between a carrier and the data center operator. It is based on the carrier's LOA/CFA.`),
  'ODF': G(`ODF (optischer Verteiler)`, `ODF (optical distribution frame)`,
    `Gestell, in dem Glasfasern an eindeutig nummerierten Ports (LC, MPO) enden. Es trennt die feste Verkabelung von den Patchkabeln.`,
    `Frame in which fibers end at uniquely numbered ports (LC, MPO). It separates the fixed cabling from the patch cords.`),
  'Spleiß': G(`Spleiß (Fusionsspleiß)`, `Fusion splice`,
    `Dauerhafte Verbindung zweier Glasfasern, die mit einem Lichtbogen verschweißt werden. Typischer Verlust: 0,02–0,05 dB.`,
    `Permanent joint between two glass fibers that are welded together with an electric arc. Typical loss: 0.02–0.05 dB.`),
  'DWDM': G(`DWDM`, `DWDM`,
    `Dense Wavelength Division Multiplexing: Viele Wellenlängen (Lichtfarben) laufen gleichzeitig über ein Faserpaar, jede als eigener Kanal mit z. B. 400 Gbit/s.`,
    `Dense wavelength division multiplexing: many wavelengths (colors of light) run over one fiber pair at the same time, each as a separate channel with e.g. 400 Gbit/s.`),
  'DCI': G(`DCI (Data Center Interconnect)`, `DCI (data center interconnect)`,
    `Verbindung zwischen Rechenzentren, z. B. zwischen Gebäuden eines Campus oder zwischen Verfügbarkeitszonen – meist per DWDM und verschlüsselt.`,
    `Connection between data centers, e.g. between buildings on a campus or between availability zones – usually via DWDM and encrypted.`),
  'BGP': G(`BGP (Border Gateway Protocol)`, `BGP (Border Gateway Protocol)`,
    `Routingprotokoll zwischen autonomen Systemen (AS) im Internet; läuft über TCP-Port 179. Wird auch innerhalb großer Rechenzentrumsnetze als Routingprotokoll eingesetzt.`,
    `Routing protocol between autonomous systems (AS) on the internet; runs over TCP port 179. Also used as the routing protocol inside large data center networks.`),
  'Peering': G(`Peering`, `Peering`,
    `Direkter, meist kostenloser Austausch von Verkehr zwischen zwei Netzen – privat per Cross-Connect oder an einem Internetknoten (IXP).`,
    `Direct, usually free exchange of traffic between two networks – privately via cross-connect or at an internet exchange point (IXP).`),
  'Transit': G(`Transit (IP-Transit)`, `IP transit`,
    `Bezahlter Zugang zum gesamten Internet: Ein Provider transportiert Verkehr zu allen Zielen und stellt dafür die vollständige Routingtabelle bereit.`,
    `Paid access to the entire internet: a provider carries traffic to all destinations and provides the full routing table for this.`),
  'IXP': G(`IXP (Internetknoten)`, `IXP (internet exchange point)`,
    `Ort, an dem viele Netze über eine gemeinsame Switch-Plattform Verkehr austauschen (Peering), z. B. DE-CIX in Frankfurt mit fast 1.100 Netzen.`,
    `Place where many networks exchange traffic over a shared switching platform (peering), e.g. DE-CIX in Frankfurt with almost 1,100 networks.`),
  'Anycast': G(`Anycast`, `Anycast`,
    `Dieselbe IP-Adresse wird von mehreren Standorten angekündigt; das Routing führt jeden Nutzer zum nächstgelegenen. Genutzt für DNS, Content Delivery und DDoS-Schutz.`,
    `The same IP address is announced from several sites; routing takes each user to the nearest one. Used for DNS, content delivery and DDoS protection.`),
  'RPKI': G(`RPKI`, `RPKI`,
    `Resource Public Key Infrastructure: digital signierte Nachweise, welches autonome System ein IP-Präfix ankündigen darf. Schützt vor gefälschten BGP-Routen.`,
    `Resource Public Key Infrastructure: digitally signed records stating which autonomous system may announce an IP prefix. Protects against forged BGP routes.`),
  'DDoS': G(`DDoS`, `DDoS`,
    `Distributed Denial of Service: Angriff, bei dem viele gekaperte Geräte (Botnetz) ein Ziel mit Verkehr überfluten, um es lahmzulegen.`,
    `Distributed denial of service: an attack in which many hijacked devices (a botnet) flood a target with traffic to bring it down.`),
  'ECMP': G(`ECMP`, `ECMP`,
    `Equal-Cost Multi-Path: Gibt es mehrere gleich gute Wege, verteilt der Router die Datenströme per Hash über Adressen und Ports auf alle Wege. Ein einzelner Datenstrom bleibt dabei auf einem Weg.`,
    `Equal-cost multi-path: if there are several equally good paths, the router spreads the data flows across all of them using a hash over addresses and ports. A single flow stays on one path.`),
  'Leaf-Spine': G(`Leaf-Spine (Clos-Netz)`, `Leaf-spine (Clos network)`,
    `Netzarchitektur mit zwei Ebenen: Jeder Leaf-Switch ist mit jedem Spine-Switch verbunden. Zwischen zwei Racks liegen immer drei Switches. Benannt nach Charles Clos (1953).`,
    `Network architecture with two levels: every leaf switch is connected to every spine switch. There are always three switches between two racks. Named after Charles Clos (1953).`),
  'ToR': G(`ToR-Switch (Top of Rack)`, `ToR switch (top of rack)`,
    `Switch oben im Rack, an den alle Server des Racks angeschlossen sind. Im Leaf-Spine-Netz ist er der Leaf und das Default-Gateway der Server.`,
    `Switch at the top of the rack to which all servers of the rack are connected. In a leaf-spine network it is the leaf and the servers' default gateway.`),
  'Spine': G(`Spine-Switch`, `Spine switch`,
    `Switch der oberen Ebene im Leaf-Spine-Netz; verbindet alle Leafs einer Halle. In Halle 1 gibt es 8 Spines als modulare Chassis.`,
    `Switch of the upper level in a leaf-spine network; connects all leaves of a hall. Hall 1 has 8 spines built as modular chassis.`),
  'Super-Spine': G(`Super-Spine`, `Super-spine`,
    `Dritte Ebene über den Spines: verbindet mehrere Hallen sowie Edge-Router und Load-Balancer. Hier: 4 Switches im Kernnetzraum.`,
    `Third level above the spines: connects several halls as well as edge routers and load balancers. Here: 4 switches in the core network room.`),
  'Überbuchung': G(`Überbuchung (Oversubscription)`, `Oversubscription`,
    `Verhältnis der Bandbreite nach unten (zu den Servern) zur Bandbreite nach oben. Beispiel ToR: 4,8 Tbit/s : 3,2 Tbit/s = 1,5 : 1.`,
    `Ratio of the bandwidth downwards (to the servers) to the bandwidth upwards. Example ToR: 4.8 Tbit/s : 3.2 Tbit/s = 1.5:1.`),
  'VXLAN': G(`VXLAN`, `VXLAN`,
    `Virtual Extensible LAN: verpackt Ethernet-Rahmen in UDP-Pakete (Port 4789) und bildet so virtuelle Schicht-2-Netze über ein geroutetes Netz. 24-Bit-Kennung: über 16 Millionen Netze statt 4.094 VLANs.`,
    `Virtual Extensible LAN: wraps Ethernet frames in UDP packets (port 4789) and thus creates virtual layer 2 networks over a routed network. 24-bit ID: more than 16 million networks instead of 4,094 VLANs.`),
  'EVPN': G(`EVPN`, `EVPN`,
    `Ethernet VPN: Steuerungsebene für VXLAN auf Basis von BGP. Verteilt MAC- und IP-Adressen gezielt an alle Switches, statt sie durch Fluten zu lernen.`,
    `Ethernet VPN: control plane for VXLAN based on BGP. Distributes MAC and IP addresses to all switches in a targeted way instead of learning them by flooding.`),
  'L4-Load-Balancer': G(`L4-Load-Balancer`, `L4 load balancer`,
    `Lastverteiler auf OSI-Schicht 4: entscheidet nur nach IP-Adressen, Ports und Protokoll (TCP/UDP). Sehr schnell; hier als Software auf Standard-Servern.`,
    `Load balancer on OSI layer 4: decides only by IP addresses, ports and protocol (TCP/UDP). Very fast; here implemented as software on standard servers.`),
  'L7-Load-Balancer': G(`L7-Load-Balancer (Reverse-Proxy)`, `L7 load balancer (reverse proxy)`,
    `Lastverteiler auf Schicht 7: versteht HTTP, beendet die TLS-Verschlüsselung und leitet Anfragen nach Hostname oder Pfad an Backend-Dienste weiter.`,
    `Load balancer on layer 7: understands HTTP, terminates TLS encryption and forwards requests to backend services based on hostname or path.`),
  'Health Check': G(`Health Check (Zustandsprüfung)`, `Health check`,
    `Regelmäßige Prüfung, z. B. alle paar Sekunden, ob ein Zielserver antwortet. Fällt er durch, nimmt der Load-Balancer ihn aus der Verteilung.`,
    `Regular check, e.g. every few seconds, whether a target server responds. If it fails, the load balancer removes it from the distribution.`),
  'Konsistentes Hashing': G(`Konsistentes Hashing`, `Consistent hashing`,
    `Verfahren, das eine Verbindung (5-Tupel aus IPs, Ports und Protokoll) immer demselben Ziel zuordnet. Ändert sich die Zahl der Ziele, wird nur ein kleiner Teil der Verbindungen neu verteilt.`,
    `Method that always maps a connection (5-tuple of IPs, ports and protocol) to the same destination. If the number of destinations changes, only a small part of the connections is redistributed.`),
  'DSR': G(`DSR (Direct Server Return)`, `DSR (direct server return)`,
    `Die Antwort des Servers geht am Load-Balancer vorbei direkt zum Client. Spart Kapazität, weil Antworten meist größer sind als Anfragen.`,
    `The server's response bypasses the load balancer and goes directly to the client. Saves capacity because responses are usually larger than requests.`),
  'Transceiver': G(`Transceiver`, `Transceiver`,
    `Steckbares Modul aus Sender und Empfänger, das elektrische Signale in Licht wandelt und umgekehrt, z. B. QSFP28, QSFP-DD oder OSFP.`,
    `Pluggable module consisting of transmitter and receiver that converts electrical signals into light and back, e.g. QSFP28, QSFP-DD or OSFP.`),
  'QSFP-DD': G(`QSFP-DD`, `QSFP-DD`,
    `Quad Small Form-factor Pluggable Double Density: Bauform für 400G und 800G mit 8 elektrischen Spuren; abwärtskompatibel zu QSFP28.`,
    `Quad small form-factor pluggable double density: form factor for 400G and 800G with 8 electrical lanes; backward compatible with QSFP28.`),
  'OSFP': G(`OSFP`, `OSFP`,
    `Octal Small Form-factor Pluggable: etwas größere Bauform für 400G, 800G und 1,6T mit 8 Spuren; besser zu kühlen, aber nicht steckkompatibel zu QSFP.`,
    `Octal small form-factor pluggable: slightly larger form factor for 400G, 800G and 1.6T with 8 lanes; easier to cool, but not plug-compatible with QSFP.`),
  'DAC': G(`DAC (Direct Attach Copper)`, `DAC (direct attach copper)`,
    `Kupferkabel mit fest angebauten Steckern. Passiv und ohne Strombedarf, für sehr kurze Strecken (bei 100G bis ca. 3 m).`,
    `Copper cable with permanently attached plugs. Passive and without power consumption, for very short distances (up to about 3 m at 100G).`),
  'AOC': G(`AOC (Active Optical Cable)`, `AOC (active optical cable)`,
    `Glasfaserkabel mit fest montierten Transceivern an beiden Enden, für Strecken bis ca. 100 m.`,
    `Fiber cable with transceivers permanently attached at both ends, for distances up to about 100 m.`),
  'LC': G(`LC-Stecker`, `LC connector`,
    `Kleiner Glasfaserstecker mit 1,25-mm-Ferrule, meist als LC-Duplex: eine Faser zum Senden, eine zum Empfangen.`,
    `Small fiber connector with a 1.25 mm ferrule, usually as LC duplex: one fiber to transmit, one to receive.`),
  'MPO': G(`MPO-Stecker`, `MPO connector`,
    `Multi-Fiber Push-On: Stecker für 12 bis 24 Fasern in einer gemeinsamen Ferrule. Genutzt für Trunk-Kabel und parallele Optiken wie 400G-DR4.`,
    `Multi-fiber push-on: connector for 12 to 24 fibers in one shared ferrule. Used for trunk cables and parallel optics such as 400G-DR4.`),
  'Singlemode': G(`Singlemode-Faser`, `Single-mode fiber`,
    `Glasfaser mit sehr dünnem Kern (ca. 9 µm), gelber Mantel (OS2). Laser bei 1.310/1.550 nm, Reichweite bis viele Kilometer.`,
    `Fiber with a very thin core (about 9 µm), yellow jacket (OS2). Lasers at 1,310/1,550 nm, reach up to many kilometers.`),
  'Multimode': G(`Multimode-Faser`, `Multimode fiber`,
    `Glasfaser mit dickerem Kern (50 µm), Mantel meist aqua (OM3/OM4). Günstige 850-nm-Laser, aber bei 100G nur ca. 100 m Reichweite.`,
    `Fiber with a thicker core (50 µm), jacket usually aqua (OM3/OM4). Low-cost 850 nm lasers, but only about 100 m reach at 100G.`),
  'OOB': G(`OOB (Out-of-Band-Management)`, `OOB (out-of-band management)`,
    `Separates, physisch getrenntes Verwaltungsnetz mit Konsolenservern und BMC-Zugängen. Funktioniert auch, wenn das Produktionsnetz ausfällt.`,
    `Separate, physically isolated management network with console servers and BMC access. Keeps working even if the production network fails.`),
  'BMC': G(`BMC (Baseboard Management Controller)`, `BMC (baseboard management controller)`,
    `Kleiner eigener Computer auf dem Server-Mainboard für die Fernwartung (Ein/Aus, Konsole, Sensoren, Firmware). Angesprochen per Redfish oder IPMI.`,
    `Small separate computer on the server mainboard for remote management (power on/off, console, sensors, firmware). Controlled via Redfish or IPMI.`),
  'PTP': G(`PTP (Precision Time Protocol)`, `PTP (Precision Time Protocol)`,
    `Zeitsynchronisation nach IEEE 1588 mit Hardware-Zeitstempeln; genauer als 1 µs. Ergänzt das einfachere NTP.`,
    `Time synchronization according to IEEE 1588 with hardware timestamps; more accurate than 1 µs. Complements the simpler NTP.`),
  'InfiniBand': G(`InfiniBand`, `InfiniBand`,
    `Hochleistungsnetz für Supercomputer und KI-Cluster mit sehr geringer Latenz und RDMA; aktuell 400 oder 800 Gbit/s pro Port.`,
    `High-performance network for supercomputers and AI clusters with very low latency and RDMA; currently 400 or 800 Gbit/s per port.`),
  'RoCE': G(`RoCE`, `RoCE`,
    `RDMA over Converged Ethernet: Ethernet, das direkte Speicherzugriffe zwischen Rechnern (RDMA) erlaubt. Muss verlustfrei konfiguriert werden; Alternative zu InfiniBand in KI-Clustern.`,
    `RDMA over Converged Ethernet: Ethernet that allows direct memory access between computers (RDMA). Must be configured to be lossless; an alternative to InfiniBand in AI clusters.`),
  'NVLink': G(`NVLink`, `NVLink`,
    `Direkte Hochgeschwindigkeitsverbindung zwischen GPUs für Scale-up, z. B. 1,8 TB/s pro GPU in einem Rack mit 72 GPUs.`,
    `Direct high-speed connection between GPUs for scale-up, e.g. 1.8 TB/s per GPU in a rack with 72 GPUs.`),
};

export default { hotspots, tour, quiz, glossary };
