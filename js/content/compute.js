// =============================================================================
// compute.js — Inhalte (Agent C2): Campus & Perimeter, Datenhalle 1, Rack, Server,
// Storage, KI-Halle, Sicherheit & Betrieb. Format: docs/DEV_GUIDE.md §9.
// Alle Texte zweisprachig (de/en). Markup im body: Absätze, **fett**, "- " Liste, "## ".
// =============================================================================

const hotspots = {};
const tour = {};
const quiz = [];
const glossary = {};

// -----------------------------------------------------------------------------
// Außengelände: Campus, Zaun, Tor, Lkw
// -----------------------------------------------------------------------------
Object.assign(hotspots, {
  'site.campus': {
    title: { de: "Der Hyperscale-Campus", en: "The hyperscale campus" },
    subtitle: {
      de: "Du stehst vor Gebäude A – einem von mehreren baugleichen Rechenzentren auf diesem Gelände.",
      en: "You are standing in front of Building A – one of several identical data centers on this site.",
    },
    body: {
      de: `Ein **Hyperscaler** ist ein Cloud-Anbieter, der IT in riesigem Maßstab betreibt – mit Hunderttausenden Servern weltweit. Gebäude A misst 128 × 72 m (rund 9.200 m²) und enthält zwei Datenhallen: Halle 1 für klassische Cloud-Dienste und Halle 2 für KI. Die IT-Geräte ziehen hier zusammen rund 13 MW. Mit Kühlung sind es etwa 15 MW – übers Jahr so viel Strom wie rund 38.000 Haushalte.

Auf dem **Campus** stehen mehrere baugleiche Gebäude. Gemeinsam bilden sie eine **Availability Zone (AZ)**, also einen Standort mit eigener Stromversorgung, Kühlung und Netzanbindung. Mehrere AZs (mindestens drei) bilden eine **Region**. Die AZs liegen einige Kilometer auseinander. So trifft ein Brand, ein Hochwasser oder ein Stromausfall nie alle gleichzeitig. Trotzdem sind sie über eigene Glasfasern so schnell verbunden (meist unter 2 ms Umlaufzeit), dass Daten synchron gespiegelt werden können.

Warum baut man einen Campus statt einzelner Gebäude?
- Ein gemeinsamer Netzanschluss über ein eigenes Umspannwerk (110 kV)
- Gemeinsame Glasfasertrassen, Sicherheitsdienst und Personal
- Einheitliche Bauweise: Ersatzteile und Abläufe sind überall gleich
- Ausbau in Phasen, je nach Nachfrage`,
      en: `A **hyperscaler** is a cloud provider that runs IT at enormous scale – with hundreds of thousands of servers worldwide. Building A measures 128 × 72 m (about 9,200 m²) and contains two data halls: Hall 1 for classic cloud services and Hall 2 for AI. Together, the IT equipment here draws about 13 MW. Including cooling it is about 15 MW – over a year that is as much electricity as roughly 38,000 German households use.

The **campus** holds several identical buildings. Together they form one **Availability Zone (AZ)**: a site with its own power supply, cooling and network connectivity. Several AZs (at least three) form a **region**. The AZs are several kilometers apart, so a fire, a flood or a power outage never hits all of them at once. Still, they are linked by dedicated fiber so fast (usually below 2 ms round-trip time) that data can be mirrored synchronously.

Why build a campus instead of single buildings?
- One shared grid connection via an on-site substation (110 kV)
- Shared fiber routes, security staff and personnel
- Identical design: spare parts and procedures are the same everywhere
- Phased build-out, driven by demand`,
    },
    facts: {
      de: [["Gebäude A", "128 × 72 m ≈ 9.200 m²"], ["Datenhallen", "2 (Cloud + KI)"], ["IT-Leistung", "≈ 13 MW (4,6 + 8,4 MW)"], ["Gesamtleistung", "≈ 15 MW inkl. Kühlung"], ["Campus", "mehrere Gebäude = 1 Availability Zone"], ["Region", "≥ 3 Availability Zones"]],
      en: [["Building A", "128 × 72 m ≈ 9,200 m²"], ["Data halls", "2 (cloud + AI)"], ["IT load", "≈ 13 MW (4.6 + 8.4 MW)"], ["Total load", "≈ 15 MW incl. cooling"], ["Campus", "several buildings = 1 availability zone"], ["Region", "≥ 3 availability zones"]],
    },
    related: ['site.fence', 'site.substation', 'site.renewables', 'mmr.dwdm', 'h1.overview'],
  },

  'site.fence': {
    title: { de: "Perimeterschutz: Zaun & Kameras", en: "Perimeter security: fence & cameras" },
    subtitle: {
      de: "Die äußerste Schale der Sicherheit: Angreifer früh erkennen und lange genug aufhalten.",
      en: "The outermost layer of security: detect intruders early and delay them long enough.",
    },
    body: {
      de: `Sicherheit im Rechenzentrum funktioniert wie eine Zwiebel: Mehrere **Schalen** liegen hintereinander. Wer an die Daten will, muss jede Schale einzeln überwinden. Das nennt man **Defense in Depth** (gestaffelte Verteidigung). Der Zaun ist die äußerste Schale – rund 930 m lang rund um das Gelände.

So ist der **Perimeter** (die Außengrenze) aufgebaut:
- **Zaun**, etwa 2,4 m hoch, mit engmaschigem Gitter (Anti-Climb): Finger und Schuhspitzen finden keinen Halt, Bolzenschneider kommen schwer durch.
- **Unterkriechschutz**: Der Zaun reicht in den Boden.
- **Detektion**: Vibrationssensoren oder ein Sensorkabel im Zaun melden Klettern und Schneiden sofort an die Sicherheitszentrale.
- **Videoüberwachung (CCTV)** mit Wärmebildkameras und Videoanalyse. Die Sichtfelder überlappen, damit es keine toten Winkel gibt.
- **Beleuchtung** und ein freier Streifen ohne Büsche entlang des Zauns.

Das Ziel ist nicht, jeden Angreifer aufzuhalten. Er soll **früh erkannt** und so lange **verzögert** werden, bis der Sicherheitsdienst da ist. Das fordern auch das BSI IT-Grundschutz-Kompendium (Baustein INF.2 „Rechenzentrum sowie Serverraum“) und die ISO/IEC 27001 (Maßnahme A.7.1 „Physische Sicherheitsperimeter“).`,
      en: `Security in a data center works like an onion: several **layers** sit one behind the other. Anyone who wants to reach the data has to overcome each layer separately. This is called **defense in depth**. The fence is the outermost layer – about 930 m long around the site.

This is how the **perimeter** (the outer boundary) is built:
- **Fence**, about 2.4 m high, with a tight mesh (anti-climb): fingers and toes find no grip, and bolt cutters have a hard time.
- **Anti-dig protection**: the fence reaches into the ground.
- **Detection**: vibration sensors or a sensor cable in the fence report climbing and cutting to the security control room immediately.
- **Video surveillance (CCTV)** with thermal cameras and video analytics. The fields of view overlap so there are no blind spots.
- **Lighting** and a clear strip without bushes along the fence.

The goal is not to stop every intruder. The intruder should be **detected early** and **delayed** until the security team arrives. This is also required by the BSI IT-Grundschutz Compendium (module INF.2 "data center and server room") and by ISO/IEC 27001 (control A.7.1 "physical security perimeters").`,
    },
    facts: {
      de: [["Zaunlänge", "≈ 930 m"], ["Höhe", "≈ 2,4 m, Anti-Climb-Gitter"], ["Detektion", "Zaunsensorik, Wärmebild, Videoanalyse"], ["Prinzip", "Erkennen – Verzögern – Reagieren"], ["Normen", "BSI INF.2, ISO 27001 A.7.1, EN 50600-2-5"]],
      en: [["Fence length", "≈ 930 m"], ["Height", "≈ 2.4 m, anti-climb mesh"], ["Detection", "fence sensors, thermal imaging, video analytics"], ["Principle", "detect – delay – respond"], ["Standards", "BSI INF.2, ISO 27001 A.7.1, EN 50600-2-5"]],
    },
    related: ['site.gate', 'sec.control', 'sec.mantrap', 'site.campus'],
  },

  'site.gate': {
    title: { de: "Zufahrtstor & Pförtnerhaus", en: "Vehicle gate & guard house" },
    subtitle: {
      de: "Fahrzeuge kommen nur angemeldet, geprüft und protokolliert auf das Gelände.",
      en: "Vehicles only enter the site when registered, checked and logged.",
    },
    body: {
      de: `Fahrzeuge kommen nur über dieses eine Tor auf das Gelände. Das **Pförtnerhaus** ist rund um die Uhr besetzt.

So läuft eine Zufahrt ab:
- **Voranmeldung**: Jede Lieferung und jeder Besuch wird vorher im System angemeldet – mit Kennzeichen, Fahrer, Zeitfenster und Ansprechpartner. Wer nicht angemeldet ist, kommt nicht hinein.
- **Kennzeichenerkennung** (ANPR) gleicht das Nummernschild automatisch mit der Anmeldung ab.
- **Ausweiskontrolle**: Das Wachpersonal prüft, ob Name und Foto des Fahrers zur Anmeldung passen.
- **Fahrzeugschleuse**: Zwischen äußerer und innerer Schranke wird das Fahrzeug kontrolliert, z. B. die **Plombe** (das nummerierte Siegel am Laderaum) und der Unterboden per Kamera.
- **Durchfahrsperren**: Versenkbare Poller und Straßenblocker sind crashgetestet (z. B. nach ISO 22343). Sie stoppen sogar einen Lkw, der absichtlich durchbrechen will.

Hier gilt das Prinzip **Need-to-Access**: Nur wer einen Auftrag hat, darf hinein – und nur dorthin, wo er hin muss. Lieferfahrer kommen zum Beispiel nur bis zur Rampe der Anlieferung, nicht ins Gebäude. Jede Ein- und Ausfahrt wird protokolliert. Diese Protokolle sind personenbezogene Daten: Nach der DSGVO dürfen sie nur so lange gespeichert werden, wie es für die Sicherheit nötig ist.`,
      en: `Vehicles can only enter the site through this one gate. The **guard house** is staffed around the clock.

This is how vehicle access works:
- **Pre-registration**: every delivery and every visit is registered in the system beforehand – with license plate, driver, time slot and contact person. Anyone not registered does not get in.
- **License plate recognition** (ANPR) automatically matches the plate with the registration.
- **ID check**: the guards verify that the driver's name and photo match the registration.
- **Vehicle sally port**: between the outer and the inner barrier the vehicle is inspected, e.g. the **seal** (the numbered tamper seal on the cargo door) and the underbody by camera.
- **Hostile vehicle barriers**: retractable bollards and road blockers are crash-tested (e.g. to ISO 22343). They stop even a truck that tries to break through on purpose.

The principle here is **need-to-access**: only people with a job to do may enter – and only where they need to go. Delivery drivers, for example, only get as far as the loading dock, not into the building. Every entry and exit is logged. These logs are personal data: under the GDPR they may only be kept as long as security requires.`,
    },
    facts: {
      de: [["Besetzung", "24/7, 365 Tage im Jahr"], ["Zufahrt", "nur mit Voranmeldung und Zeitfenster"], ["Kontrolle", "Kennzeichen, Ausweis, Plombe, Unterboden"], ["Sperren", "crashgetestete Poller und Straßenblocker"], ["Nachweis", "jede Ein- und Ausfahrt wird protokolliert"]],
      en: [["Staffing", "24/7, 365 days a year"], ["Access", "only with pre-registration and time slot"], ["Checks", "license plate, ID, seal, underbody"], ["Barriers", "crash-tested bollards and road blockers"], ["Audit trail", "every entry and exit is logged"]],
    },
    related: ['site.fence', 'site.truck', 'sec.lobby', 'sec.control'],
  },

  'site.truck': {
    title: { de: "Lkw an der Anlieferung", en: "Truck at the loading dock" },
    subtitle: {
      de: "Neue Hardware kommt nicht im Karton, sondern als fertiges Rack: „Rack and Roll“.",
      en: "New hardware does not arrive in boxes but as a finished rack: “rack and roll”.",
    },
    body: {
      de: `Dieser Sattelzug bringt neue Hardware – aber nicht in vielen Kartons, sondern als **vorintegrierte Racks**. Der Hersteller hat Server, Switches, Stromverteiler und Kabel schon im Werk eingebaut, verkabelt und getestet. Hier vor Ort rollt das ganze Rack nur noch in die Halle. Das nennt man **„Rack and Roll“**. Es spart Wochen an Montagezeit und vermeidet Verpackungsmüll im Gebäude.

Ein Cloud-Rack wiegt beladen rund 1.000 kg, ein KI-Rack etwa 1,4 t. Ein Sattelzug bringt deshalb je nach Gewicht etwa 15 bis 20 Racks. Wichtig beim Transport:
- **Luftfederung** am Lkw dämpft Stöße, damit Lötstellen und Steckverbindungen heil bleiben.
- **Kipp- und Stoßindikatoren** an der Verpackung zeigen, ob die Ladung zu hart behandelt wurde.
- Der Laderaum ist **verplombt**. Die Plombennummer wird am Tor und an der Rampe mit den Lieferpapieren verglichen.
- Wertvolle Ladung fährt mit **GPS-Ortung**, manchmal mit Begleitschutz. Ein einziges KI-Rack kann mehrere Millionen Euro kosten.

An der Rampe gleicht eine **Überladebrücke** den Höhenunterschied zwischen Ladefläche (etwa 1,2 m) und Hallenboden aus. Die Rolltore sind 3,4 m breit und 4 m hoch. So passen auch 2,3 m hohe Racks auf Rollen hindurch.`,
      en: `This semi-trailer truck brings new hardware – not in many boxes, but as **pre-integrated racks**. The manufacturer has already installed, cabled and tested servers, switches, power distribution and cables at the factory. On site, the whole rack simply rolls into the hall. This is called **"rack and roll"**. It saves weeks of installation time and keeps packaging waste out of the building.

A loaded cloud rack weighs about 1,000 kg, an AI rack about 1.4 t. Depending on weight, one truck therefore carries about 15 to 20 racks. Important during transport:
- **Air suspension** on the truck dampens shocks so solder joints and connectors stay intact.
- **Tilt and shock indicators** on the packaging show whether the load was handled too roughly.
- The cargo area is **sealed**. The seal number is compared with the shipping documents at the gate and at the dock.
- Valuable cargo travels with **GPS tracking**, sometimes with a security escort. A single AI rack can cost several million euros.

At the dock, a **dock leveler** bridges the height difference between the truck bed (about 1.2 m) and the floor. The roller doors are 3.4 m wide and 4 m high, so even 2.3 m tall racks on casters fit through.`,
    },
    facts: {
      de: [["Ladung", "≈ 15–20 vorintegrierte Racks"], ["Gewicht je Rack", "≈ 1 t (Cloud) bis ≈ 1,4 t (KI)"], ["Rolltore", "3,4 × 4,0 m"], ["Transportschutz", "Luftfederung, Kipp-/Stoßindikatoren"], ["Sicherung", "Plombe, GPS-Ortung, Voranmeldung"]],
      en: [["Load", "≈ 15–20 pre-integrated racks"], ["Weight per rack", "≈ 1 t (cloud) to ≈ 1.4 t (AI)"], ["Roller doors", "3.4 × 4.0 m"], ["Transport protection", "air suspension, tilt/shock indicators"], ["Security", "seal, GPS tracking, pre-registration"]],
    },
    related: ['ops.dock', 'ops.staging', 'site.gate', 'h2.gpuRack'],
  },
});

// -----------------------------------------------------------------------------
// Datenhalle 1: Überblick, Compute, Storage
// -----------------------------------------------------------------------------
Object.assign(hotspots, {
  'h1.overview': {
    title: { de: "Datenhalle 1 – die Cloud-Halle", en: "Data Hall 1 – the cloud hall" },
    subtitle: {
      de: "1.360 m², 384 Rack-Stellplätze, rund 4,6 MW IT-Last – und kein Doppelboden.",
      en: "1,360 m², 384 rack positions, about 4.6 MW of IT load – and no raised floor.",
    },
    body: {
      de: `Du stehst in der **Datenhalle**, auch **White Space** genannt: 40 × 34 m, also 1.360 m². Hier ist Platz für **384 Racks** in vier **Pods**. Ein Pod besteht aus zwei Rack-Reihen, die Rücken an Rücken stehen. Ein breiter Mittelgang teilt alle Reihen in eine West- und eine Osthälfte.

So ist die Halle organisiert:
- **Kaltgänge** (2,4 m breit) liegen vor den Rack-Fronten. Hier strömt die kühle Zuluft der **Lüfterwände** an beiden Hallenenden entlang.
- **Warmgänge** (1,2 m breit) zwischen den Rack-Rückseiten sind **eingehaust**. Die warme Abluft steigt durch einen Kamin in den Deckenraum (Rückluft-Plenum) und fließt zurück zu den Kühlregistern.
- **Kein Doppelboden**: Der Boden ist eine massive Betonplatte. Alles verläuft oben: Stromschienen in 3,2 m Höhe, gelbe Glasfaserkanäle in 2,75 m Höhe. Die Decke liegt bei 5 m.

Jedes Rack ist für etwa 15 kW ausgelegt. Zusammen ziehen die IT-Geräte rund 4,6 MW. Das sind etwa 3,4 kW pro Quadratmeter – rund hundertmal so viel wie in einem Büro.

Die Aufteilung: Pod 1 enthält die Frontend-Racks, die Pods 1, 2 und 4 enthalten Compute-Racks, Pod 3 ist der Storage-Pod. In Pod 4 sind noch Stellplätze frei.`,
      en: `You are standing in the **data hall**, also called the **white space**: 40 × 34 m, i.e. 1,360 m². There is room for **384 racks** in four **pods**. A pod consists of two rows of racks standing back to back. A wide central aisle splits all rows into a west half and an east half.

This is how the hall is organized:
- **Cold aisles** (2.4 m wide) run in front of the rack fronts. Here the cool supply air from the **fan walls** at both ends of the hall flows along.
- **Hot aisles** (1.2 m wide) between the rack backs are **contained**. The warm exhaust air rises through a chimney into the ceiling space (return-air plenum) and flows back to the cooling coils.
- **No raised floor**: the floor is a solid concrete slab. Everything runs overhead: busways at 3.2 m height, yellow fiber trays at 2.75 m. The ceiling is at 5 m.

Each rack is designed for about 15 kW. Together the IT equipment draws about 4.6 MW. That is about 3.4 kW per square meter – roughly a hundred times as much as in an office.

The layout: pod 1 contains the frontend racks, pods 1, 2 and 4 contain compute racks, and pod 3 is the storage pod. Pod 4 still has free positions.`,
    },
    facts: {
      de: [["Fläche", "40 × 34 m = 1.360 m²"], ["Stellplätze", "384 Racks in 4 Pods"], ["Leistung", "≈ 15 kW je Rack, ≈ 4,6 MW IT"], ["Gänge", "Kaltgang 2,4 m, Warmgang 1,2 m (eingehaust)"], ["Höhen", "Glasfaser 2,75 m, Stromschiene 3,2 m, Decke 5 m"]],
      en: [["Area", "40 × 34 m = 1,360 m²"], ["Positions", "384 racks in 4 pods"], ["Power", "≈ 15 kW per rack, ≈ 4.6 MW IT"], ["Aisles", "cold aisle 2.4 m, hot aisle 1.2 m (contained)"], ["Heights", "fiber 2.75 m, busway 3.2 m, ceiling 5 m"]],
    },
    diagram: 'airflow',
    related: ['h1.coldAisle', 'h1.hotAisle', 'h1.busway', 'h1.fiberTray', 'cool.fanWall', 'h1.labels'],
  },

  'h1.computeRow': {
    title: { de: "Compute-Racks: Hier läuft die Cloud", en: "Compute racks: this is where the cloud runs" },
    subtitle: {
      de: "Tausende Server werden per Virtualisierung sicher auf viele Kunden aufgeteilt.",
      en: "Thousands of servers are shared securely among many customers through virtualization.",
    },
    body: {
      de: `In den Pods 1, 2 und 4 stehen die **Compute-Racks**. Hier laufen Webshops, Datenbanken, Apps und Firmen-IT vieler Kunden. Allein in dieser Halle arbeiten rund 10.000 Server mit fast 2 Millionen CPU-Kernen.

Kein Kunde bekommt einfach „seinen“ Server. Stattdessen teilt **Virtualisierung** die Hardware auf. Ein **Hypervisor** (eine schlanke Software-Schicht direkt auf der Hardware, Typ 1) erzeugt viele **virtuelle Maschinen (VMs)**. Jede VM verhält sich wie ein eigener Rechner mit eigenem Betriebssystem. Ein Beispiel: Ein Server mit 384 Threads und 1,5 TB RAM trägt etwa 45 VMs mit je 8 vCPUs und 32 GB RAM. Den Rest braucht der Hypervisor selbst.

Noch leichter sind **Container**, die z. B. mit Kubernetes verwaltet werden. Sie teilen sich den Kernel des Betriebssystems und starten in Sekunden.

**Mandantenfähigkeit** heißt: Viele Kunden (Mandanten) nutzen dieselbe Hardware, sehen aber nie die Daten der anderen. Dafür sorgen der Hypervisor, getrennte virtuelle Netze (z. B. VXLAN) und Verschlüsselung. Mit **Confidential Computing** ist sogar der Arbeitsspeicher einer VM verschlüsselt – selbst der Betreiber kann nicht hineinschauen. Das hilft beim Datenschutz nach DSGVO. Regeln für sichere Virtualisierung findest du im BSI-Baustein SYS.1.5.`,
      en: `Pods 1, 2 and 4 hold the **compute racks**. This is where online shops, databases, apps and corporate IT of many customers run. This hall alone holds about 10,000 servers with almost 2 million CPU cores.

No customer simply gets "their" server. Instead, **virtualization** divides the hardware. A **hypervisor** (a thin software layer running directly on the hardware, type 1) creates many **virtual machines (VMs)**. Each VM behaves like a separate computer with its own operating system. An example: a server with 384 threads and 1.5 TB of RAM carries about 45 VMs with 8 vCPUs and 32 GB of RAM each. The hypervisor itself needs the rest.

**Containers** are even lighter; they are managed e.g. with Kubernetes. They share the kernel of the operating system and start within seconds.

**Multi-tenancy** means: many customers (tenants) use the same hardware but never see each other's data. The hypervisor, separate virtual networks (e.g. VXLAN) and encryption make sure of that. With **confidential computing**, even the main memory of a VM is encrypted – not even the operator can look inside. This helps with data protection under the GDPR. You will find rules for secure virtualization in the BSI module SYS.1.5.`,
    },
    facts: {
      de: [["Pods", "1, 2 und 4 (Pod 1 auch Frontend)"], ["Server", "≈ 10.000 in Halle 1"], ["Beispiel", "≈ 45 VMs à 8 vCPU / 32 GB je Server"], ["Isolation", "Hypervisor, VXLAN, Verschlüsselung"], ["BSI-Bausteine", "SYS.1.5 Virtualisierung, SYS.1.6 Container"]],
      en: [["Pods", "1, 2 and 4 (pod 1 also frontend)"], ["Servers", "≈ 10,000 in Hall 1"], ["Example", "≈ 45 VMs with 8 vCPU / 32 GB per server"], ["Isolation", "hypervisor, VXLAN, encryption"], ["BSI modules", "SYS.1.5 virtualization, SYS.1.6 containers"]],
    },
    diagram: 'requestFlow',
    related: ['rack.overview', 'rack.server', 'srv.cpu', 'h1.frontend', 'h1.storageRow'],
  },

  'h1.storageRow': {
    title: { de: "Storage-Racks: das Gedächtnis der Cloud", en: "Storage racks: the memory of the cloud" },
    subtitle: {
      de: "Pod 3 speichert Petabytes – und verteilt die Daten so, dass Plattenausfälle nichts ausmachen.",
      en: "Pod 3 stores petabytes – and spreads the data so that disk failures do not matter.",
    },
    body: {
      de: `In Pod 3 stehen die **Storage-Racks**. Jedes enthält 8 Gehäuse mit je 4 HE und 60 Festplatten à 24 TB. Das sind 480 Platten mit rund 11,5 PB Rohkapazität – pro Rack! Festplatten (HDDs) sind langsamer als SSDs, aber pro Terabyte viel günstiger. Darum liegen große, selten genutzte Daten auf HDDs und häufig genutzte Daten auf SSDs.

Die Cloud bietet drei Arten von Speicher:
- **Blockspeicher**: virtuelle Festplatten für VMs
- **Dateispeicher**: Freigaben mit Ordnern, z. B. über NFS oder SMB
- **Objektspeicher**: Dateien („Objekte“) mit Metadaten in „Buckets“, abrufbar per HTTPS über eine REST-API (S3-kompatibel)

Bei so vielen Platten fällt fast jeden Tag irgendwo eine aus. Deshalb schützt man die Daten durch Redundanz:
- **Replikation**: drei vollständige Kopien in verschiedenen Racks. Einfach und schnell, aber 200 % Mehrbedarf.
- **Erasure Coding**: Die Daten werden z. B. in 10 Teile zerlegt, dazu kommen 4 Paritätsteile. Beliebige 4 der 14 Teile dürfen ausfallen. Der Mehrbedarf liegt nur bei 40 %.

Wichtig: Replikation ist **kein Backup**. Löschst du versehentlich eine Datei, ist sie überall gelöscht. Backups mit älteren Versionen gehören zusätzlich dazu (3-2-1-Regel).`,
      en: `Pod 3 holds the **storage racks**. Each contains 8 enclosures of 4U, each with 60 hard drives of 24 TB. That makes 480 drives with about 11.5 PB of raw capacity – per rack! Hard disk drives (HDDs) are slower than SSDs but much cheaper per terabyte. That is why large, rarely used data lives on HDDs and frequently used data on SSDs.

The cloud offers three kinds of storage:
- **Block storage**: virtual disks for VMs
- **File storage**: shares with folders, e.g. via NFS or SMB
- **Object storage**: files ("objects") with metadata in "buckets", accessed via HTTPS through a REST API (S3-compatible)

With so many drives, one fails somewhere almost every day. That is why data is protected by redundancy:
- **Replication**: three complete copies in different racks. Simple and fast, but 200 % overhead.
- **Erasure coding**: the data is split into e.g. 10 fragments, plus 4 parity fragments. Any 4 of the 14 fragments may fail. The overhead is only 40 %.

Important: replication is **not a backup**. If you accidentally delete a file, it is deleted everywhere. Backups with older versions are needed in addition (3-2-1 rule).`,
    },
    facts: {
      de: [["Pro Rack", "8 × 4 HE mit je 60 HDDs à 24 TB"], ["Rohkapazität", "≈ 11,5 PB je Rack"], ["Speicherarten", "Block, Datei, Objekt"], ["Replikation 3×", "200 % Mehrbedarf"], ["Erasure Coding 10+4", "40 % Mehrbedarf, 4 Ausfälle tolerierbar"]],
      en: [["Per rack", "8 × 4U with 60 HDDs of 24 TB each"], ["Raw capacity", "≈ 11.5 PB per rack"], ["Storage types", "block, file, object"], ["Replication 3×", "200 % overhead"], ["Erasure coding 10+4", "40 % overhead, 4 failures tolerated"]],
    },
    related: ['h1.computeRow', 'h2.storage', 'ops.spares', 'ops.destruction'],
  },
});

// -----------------------------------------------------------------------------
// Datenhalle 1: Reserve, Beschriftung, Arbeitssicherheit
// -----------------------------------------------------------------------------
Object.assign(hotspots, {
  'h1.reserve': {
    title: { de: "Freie Stellplätze: Platz für morgen", en: "Empty positions: room for tomorrow" },
    subtitle: {
      de: "Kapazitätsplanung: Fläche ist selten knapp – Strom und Kühlung schon.",
      en: "Capacity planning: space is rarely scarce – power and cooling are.",
    },
    body: {
      de: `In Pod 4 sind noch einige Stellplätze leer. Das ist kein Zufall, sondern **Kapazitätsplanung**. Ein Rechenzentrum wird selten auf einmal voll ausgebaut. Gebäude, Stromschienen und Kühlwege werden für den Endausbau gebaut. Server, USV-Module oder Kältemaschinen kommen dagegen **in Phasen** dazu – erst dann, wenn die Kunden sie wirklich brauchen.

Für jeden Stellplatz zählen mehrere Ressourcen:
- **Fläche** und Gewicht (ein Rack wiegt bis zu 1 t)
- **Strom**: Leistung pro Rack, pro Stromschiene und pro USV
- **Kühlung**: Wie viel Wärme kann die Luft hier abführen?
- **Netz**: freie Ports an den Switches und freie Fasern in den Kanälen

Meist ist nicht die Fläche knapp, sondern der Strom. Reservierte, aber ungenutzte Leistung nennt man **Stranded Capacity**. Sie kostet Geld, ohne zu nutzen.

Die Planung reicht 18 bis 24 Monate voraus, denn Transformatoren und große Schaltanlagen haben Lieferzeiten von ein bis drei Jahren. Die ISO 27001 fordert dafür ein **Kapazitätsmanagement** (Maßnahme A.8.6).

Wichtig für die Kühlung: Eine leere Position muss mit einer Abdeckung verschlossen sein. Sonst hat die Einhausung ein Loch, und warme Luft strömt zurück in den Kaltgang.`,
      en: `Some positions in pod 4 are still empty. That is not by chance – it is **capacity planning**. A data center is rarely fully built out at once. The building, busways and cooling paths are built for the final stage. Servers, UPS modules or chillers, however, are added **in phases** – only when customers really need them.

Several resources count for every position:
- **Space** and weight (a rack weighs up to 1 t)
- **Power**: capacity per rack, per busway and per UPS
- **Cooling**: how much heat can the air remove here?
- **Network**: free ports on the switches and free fibers in the trays

Usually it is not space that runs short, but power. Reserved but unused capacity is called **stranded capacity**. It costs money without being useful.

Planning looks 18 to 24 months ahead, because transformers and large switchgear have lead times of one to three years. ISO 27001 requires **capacity management** for this (control A.8.6).

Important for cooling: an empty position must be closed with a cover. Otherwise the containment has a hole, and warm air flows back into the cold aisle.`,
    },
    facts: {
      de: [["Freie Positionen", "in Pod 4"], ["Ausbau", "in Phasen (modular)"], ["Ressourcen", "Fläche, Gewicht, Strom, Kühlung, Netz"], ["Planungshorizont", "≈ 18–24 Monate"], ["Norm", "ISO 27001 A.8.6 Kapazitätsmanagement"]],
      en: [["Free positions", "in pod 4"], ["Build-out", "in phases (modular)"], ["Resources", "space, weight, power, cooling, network"], ["Planning horizon", "≈ 18–24 months"], ["Standard", "ISO 27001 A.8.6 capacity management"]],
    },
    related: ['h1.overview', 'ops.dcim', 'rack.blanking', 'h1.hotAisle'],
  },

  'h1.labels': {
    title: { de: "Beschriftung: Jedes Gerät hat eine Adresse", en: "Labeling: every device has an address" },
    subtitle: {
      de: "H1-R07-12-U22 – so findest du unter Tausenden Servern genau den richtigen.",
      en: "H1-R07-12-U22 – this is how you find exactly the right server among thousands.",
    },
    body: {
      de: `In einer Halle mit Tausenden gleich aussehenden Servern brauchst du für jedes Gerät eine eindeutige **Adresse**. Hier gilt dieses Schema:

**H1-R07-12-U22** bedeutet:
- **H1** = Halle 1
- **R07** = Reihe 7
- **12** = Rack Nummer 12 in dieser Reihe
- **U22** = Höheneinheit 22 im Rack (gezählt von unten, U1 ist ganz unten)

Die Schilder findest du an den Reihenenden, oben an jedem Rack (vorne und hinten) und an jedem Gerät. Dazu kommt ein **Asset-Tag** mit Barcode oder QR-Code und der Seriennummer. Auch jedes Kabel ist an **beiden Enden** beschriftet, mit Quelle und Ziel.

Warum ist das so wichtig? Ein Techniker bekommt zum Beispiel den Auftrag: „Tausche SSD 3 in H1-R07-12-U22.“ Zieht er die Platte im falschen Server, fällt vielleicht ein Kundensystem aus. Deshalb schaltet das Monitoring vorher per Fernzugriff die blaue **Locator-LED** (UID-LED) am richtigen Server ein. Erst wenn Schild und LED übereinstimmen, wird gearbeitet.

Alle Adressen stehen im **DCIM**, der Datenbank für die gesamte Infrastruktur. Regeln für die Beschriftung findest du z. B. in der EN 50174 und in ANSI/TIA-606.`,
      en: `In a hall with thousands of identical-looking servers you need a unique **address** for every device. This is the scheme used here:

**H1-R07-12-U22** means:
- **H1** = Hall 1
- **R07** = row 7
- **12** = rack number 12 in this row
- **U22** = rack unit 22 in the rack (counted from the bottom, U1 is at the very bottom)

You will find the labels at the row ends, at the top of every rack (front and back) and on every device. In addition there is an **asset tag** with a barcode or QR code and the serial number. Every cable is labeled at **both ends** as well, with source and destination.

Why does this matter so much? A technician gets a work order like: "Replace SSD 3 in H1-R07-12-U22." If they pull the drive from the wrong server, a customer system may go down. That is why monitoring first switches on the blue **locator LED** (UID LED) on the correct server remotely. Work only starts when the label and the LED match.

All addresses are stored in the **DCIM**, the database for the entire infrastructure. You will find labeling rules e.g. in EN 50174 and ANSI/TIA-606.`,
    },
    facts: {
      de: [["Beispiel", "H1-R07-12-U22"], ["Bedeutung", "Halle – Reihe – Rack – Höheneinheit"], ["Zählung", "U1 unten, U48 oben"], ["Kennzeichnung", "Schild, Barcode/QR, Seriennummer"], ["Normen", "EN 50174, ANSI/TIA-606"]],
      en: [["Example", "H1-R07-12-U22"], ["Meaning", "hall – row – rack – rack unit"], ["Counting", "U1 at the bottom, U48 at the top"], ["Marking", "label, barcode/QR, serial number"], ["Standards", "EN 50174, ANSI/TIA-606"]],
    },
    diagram: 'rackElevation',
    related: ['rack.overview', 'ops.dcim', 'srv.bmc', 'rack.cabling'],
  },

  'h1.safety': {
    title: { de: "Arbeitssicherheit in der Halle", en: "Safety in the data hall" },
    subtitle: {
      de: "Lärm, Hitze, Gewicht, Elektrostatik und Strom – hier arbeitet niemand ohne Schutz.",
      en: "Noise, heat, weight, static electricity and power – nobody works here unprotected.",
    },
    body: {
      de: `Eine Datenhalle sieht sauber und harmlos aus. Trotzdem gibt es echte Gefahren:
- **Lärm**: Tausende Lüfter erzeugen oft 80 bis 90 dB(A). Ab 80 dB(A) muss der Arbeitgeber Gehörschutz bereitstellen, ab 85 dB(A) musst du ihn tragen (Lärm- und Vibrations-Arbeitsschutzverordnung).
- **Hitze**: Im eingehausten Warmgang hat die Luft 35 bis 45 °C. Arbeite dort nur kurz, trink genug und mach Pausen.
- **Elektrostatische Entladung (ESD)**: Einen Funken spürst du erst ab etwa 3.000 V. Ein Chip kann schon unter 100 V Schaden nehmen. Darum: ESD-Armband, ESD-Schuhe und Bauteile nur am Rand anfassen.
- **Gewicht**: Ein 1-HE-Server wiegt rund 20 kg, ein Storage-Gehäuse über 100 kg. Schwere Teile hebst du zu zweit oder mit einem Server-Lift. Ziehe nie mehrere Geräte gleichzeitig aus dem Rack – es könnte kippen.
- **Strom**: Stromschienen und PDUs öffnen nur Elektrofachkräfte (DGUV Vorschrift 3, fünf Sicherheitsregeln).
- **Laser**: Schau nie in ein Glasfaserende. Das Infrarotlicht ist unsichtbar und kann die Netzhaut schädigen.

Die Grundregeln: Sicherheitsschuhe mit ESD-Schutz tragen, **nie allein arbeiten** und bei Löschgasalarm die Halle sofort verlassen. Die Fluchtwege sind grün gekennzeichnet.`,
      en: `A data hall looks clean and harmless. Still, there are real hazards:
- **Noise**: thousands of fans often produce 80 to 90 dB(A). From 80 dB(A) the employer must provide hearing protection; from 85 dB(A) you must wear it (German noise and vibration occupational safety ordinance).
- **Heat**: inside the contained hot aisle the air is 35 to 45 °C. Only work there briefly, drink enough and take breaks.
- **Electrostatic discharge (ESD)**: you only feel a spark from about 3,000 V. A chip can be damaged below 100 V. So: wear an ESD wrist strap and ESD shoes, and touch components only at the edges.
- **Weight**: a 1U server weighs about 20 kg, a storage enclosure more than 100 kg. Lift heavy parts with two people or a server lift. Never pull several devices out of the rack at the same time – it could tip over.
- **Electricity**: only qualified electricians open busways and PDUs (DGUV regulation 3, five safety rules).
- **Lasers**: never look into a fiber end. The infrared light is invisible and can damage your retina.

The basic rules: wear safety shoes with ESD protection, **never work alone**, and leave the hall immediately when the extinguishing gas alarm sounds. Escape routes are marked in green.`,
    },
    facts: {
      de: [["Lärm", "oft 80–90 dB(A) → Gehörschutz"], ["Warmgang", "35–45 °C"], ["ESD", "Schäden schon unter 100 V möglich"], ["Heben", "Server ≈ 20 kg, Storage-Gehäuse > 100 kg"], ["Grundregel", "nie allein arbeiten"]],
      en: [["Noise", "often 80–90 dB(A) → hearing protection"], ["Hot aisle", "35–45 °C"], ["ESD", "damage possible below 100 V"], ["Lifting", "server ≈ 20 kg, storage enclosure > 100 kg"], ["Basic rule", "never work alone"]],
    },
    related: ['h1.hotAisle', 'ops.workbench', 'h1.fire', 'fire.gas'],
  },
});

// -----------------------------------------------------------------------------
// Hero-Rack: Überblick, Server im Rack, Blindblenden
// -----------------------------------------------------------------------------
Object.assign(hotspots, {
  'rack.overview': {
    title: { de: "Das Rack: 19 Zoll, 48 Höheneinheiten", en: "The rack: 19 inches, 48 rack units" },
    subtitle: {
      de: "Ein genormter Schrank, der Server, Netz und Strom auf 0,72 m² bündelt.",
      en: "A standardized cabinet that bundles servers, network and power on 0.72 m².",
    },
    body: {
      de: `Ein **Rack** ist ein genormter Schrank für IT-Geräte. Dieses hier ist 2,3 m hoch, 600 mm breit und 1.200 mm tief. Beladen wiegt es rund 1.000 kg – so viel wie ein Kleinwagen.

**19 Zoll** (482,6 mm) ist die Breite der Frontplatten. Die Höhe misst man in **Höheneinheiten** (HE, englisch U): 1 HE = 44,45 mm. 48 HE ergeben gut 2,13 m Einbauraum. Gezählt wird von unten nach oben.

So ist das Rack bestückt (von oben nach unten):
- **U48**: Glasfaser-Kassette (MPO auf LC) – hier kommt das Netz aus dem gelben Kabelkanal an
- **U47**: **ToR-Switch** (Top of Rack) mit 48 × 100G zu den Servern und 8 × 400G zu den Spine-Switches
- **U46**: **OOB-Switch** mit 48 × 1G für das getrennte Management-Netz
- **U43–U45**: Kabelführung und Blindblenden
- **U7–U42**: **36 Server** mit je 1 HE
- **U1–U6**: Blindblenden als Reserve

Hinten hängen senkrecht zwei Steckdosenleisten (**Rack-PDUs**) A und B mit Drehstrom. Jeder Server hängt an beiden. Vorne und hinten schließen gelochte Türen mit elektronischem Schloss das Rack ab.

Beachtlich: Das Rack drückt mit rund 1,4 t pro m² auf den Boden und gibt etwa 15 kW Wärme ab.`,
      en: `A **rack** is a standardized cabinet for IT equipment. This one is 2.3 m high, 600 mm wide and 1,200 mm deep. Fully loaded it weighs about 1,000 kg – as much as a small car.

**19 inches** (482.6 mm) is the width of the front panels. Height is measured in **rack units** (U, German HE): 1 U = 44.45 mm. 48 U give a good 2.13 m of mounting space. Units are counted from the bottom up.

This is how the rack is equipped (from top to bottom):
- **U48**: fiber cassette (MPO to LC) – this is where the network arrives from the yellow fiber tray
- **U47**: **ToR switch** (top of rack) with 48 × 100G to the servers and 8 × 400G to the spine switches
- **U46**: **OOB switch** with 48 × 1G for the separate management network
- **U43–U45**: cable management and blanking panels
- **U7–U42**: **36 servers** of 1U each
- **U1–U6**: blanking panels as reserve

At the back, two vertical power strips (**rack PDUs**) A and B with three-phase power are mounted. Every server is connected to both. Perforated front and rear doors with electronic locks close off the rack.

Remarkable: the rack presses on the floor with about 1.4 t per m² and gives off about 15 kW of heat.`,
    },
    facts: {
      de: [["Maße (H × B × T)", "2,3 m × 600 mm × 1.200 mm"], ["Einbauraum", "48 HE à 44,45 mm ≈ 2,13 m"], ["Gewicht", "≈ 1.000 kg beladen"], ["Bestückung", "36 Server, ToR, OOB, Glasfaser-Kassette"], ["Leistung", "≈ 15 kW"], ["Strom", "2 Rack-PDUs (A/B), dreiphasig"]],
      en: [["Size (H × W × D)", "2.3 m × 600 mm × 1,200 mm"], ["Mounting space", "48 U of 44.45 mm ≈ 2.13 m"], ["Weight", "≈ 1,000 kg loaded"], ["Equipment", "36 servers, ToR, OOB, fiber cassette"], ["Power", "≈ 15 kW"], ["Power feed", "2 rack PDUs (A/B), three-phase"]],
    },
    diagram: 'rackElevation',
    related: ['rack.tor', 'rack.oob', 'rack.patch', 'rack.pdu', 'rack.server', 'rack.blanking'],
  },

  'rack.server': {
    title: { de: "Ein 1-HE-Server im Rack", en: "A 1U server in the rack" },
    subtitle: {
      de: "36 dieser flachen Server stecken in jedem Compute-Rack – alle gleich gebaut.",
      en: "36 of these flat servers sit in every compute rack – all built the same way.",
    },
    body: {
      de: `Jeder dieser flachen Einschübe ist ein vollständiger **Server**: ein Computer, der Dienste für andere Rechner bereitstellt. Er ist nur 1 HE (44,45 mm) hoch, aber rund 80 cm tief. Er enthält dieselben Bausteine wie dein PC – nur größer, doppelt vorhanden und aus der Ferne wartbar.

Was du vorne siehst:
- 8 Schächte für **NVMe-SSDs** (Format E1.S), die im laufenden Betrieb tauschbar sind (**Hot-Swap**)
- Status-LEDs und die blaue **Locator-LED** zum Wiederfinden
- Lüftungsschlitze: Hier strömt die kalte Luft hinein

Was du hinten siehst:
- Zwei Netzteile mit je einem Stromkabel: eins zur PDU A, eins zur PDU B
- Den 100G-Netzwerkanschluss mit DAC-Kabel zum ToR-Switch oben im Rack
- Einen 1G-Port für den **BMC**, verbunden mit dem OOB-Switch
- Die warme Abluft, die in den Warmgang strömt

Im Mittel braucht ein Server rund 400 W, unter Volllast deutlich mehr. 36 Server ergeben zusammen etwa 14,4 kW – fast das ganze Rack-Budget von 15 kW.

In der Cloud ist ein Server **Massenware**: Fällt einer aus, verschiebt die Software seine VMs auf andere Server. Repariert wird später in Ruhe.`,
      en: `Each of these flat units is a complete **server**: a computer that provides services to other computers. It is only 1U (44.45 mm) high but about 80 cm deep. It contains the same building blocks as your PC – just bigger, duplicated and remotely manageable.

What you see at the front:
- 8 bays for **NVMe SSDs** (E1.S form factor) that can be swapped during operation (**hot-swap**)
- Status LEDs and the blue **locator LED** to find the server again
- Ventilation slots: this is where the cold air enters

What you see at the back:
- Two power supplies with one power cable each: one to PDU A, one to PDU B
- The 100G network port with a DAC cable to the ToR switch at the top of the rack
- A 1G port for the **BMC**, connected to the OOB switch
- The warm exhaust air flowing into the hot aisle

On average a server needs about 400 W, considerably more under full load. 36 servers add up to about 14.4 kW – almost the entire rack budget of 15 kW.

In the cloud a server is a **commodity**: if one fails, software moves its VMs to other servers. Repairs happen later, without hurry.`,
    },
    facts: {
      de: [["Bauhöhe", "1 HE = 44,45 mm"], ["Anzahl", "36 je Compute-Rack (U7–U42)"], ["Leistung", "≈ 400 W im Mittel"], ["Anschlüsse", "1 × 100G Daten, 1 × 1G BMC, 2 × Strom"], ["Luftstrom", "von vorne (kalt) nach hinten (warm)"]],
      en: [["Height", "1U = 44.45 mm"], ["Quantity", "36 per compute rack (U7–U42)"], ["Power", "≈ 400 W on average"], ["Connections", "1 × 100G data, 1 × 1G BMC, 2 × power"], ["Airflow", "front (cold) to back (warm)"]],
    },
    diagram: 'serverTop',
    related: ['srv.cpu', 'srv.ssd', 'srv.nic', 'srv.psu', 'srv.bmc', 'rack.rails'],
  },

  'rack.blanking': {
    title: { de: "Blindblenden: kleine Teile, große Wirkung", en: "Blanking panels: small parts, big effect" },
    subtitle: {
      de: "Jede offene Höheneinheit ist eine Abkürzung für die Luft – und kostet Energie.",
      en: "Every open rack unit is a shortcut for the air – and wastes energy.",
    },
    body: {
      de: `Eine **Blindblende** ist eine einfache Abdeckung aus Kunststoff oder Blech. Sie verschließt leere Höheneinheiten in der Rack-Front. In diesem Rack sitzen Blenden in U1 bis U6 und im Bereich U43 bis U45.

Die Server saugen vorne kalte Luft an und blasen hinten warme Luft aus. Ein Loch in der Front ist eine Abkürzung für die Luft:
- Warme Abluft strömt zurück nach vorne (**Rezirkulation**). Die Server darüber saugen vorgewärmte Luft an und werden mehrere Kelvin wärmer.
- Oder kalte Luft rauscht ungenutzt in den Warmgang (**Bypass**). Sie wurde teuer gekühlt und kühlt nichts.

Die Folgen: Die Lüfter drehen schneller. Ihre Leistung steigt mit der dritten Potenz der Drehzahl – 20 % mehr Drehzahl kosten rund 73 % mehr Strom. Die Kühlanlage muss mehr und kältere Luft liefern. Bauteile altern schneller, und im schlimmsten Fall bremsen sich die CPUs selbst aus (**Throttling**).

Deshalb gilt: **Jede leere HE wird verschlossen.** Dazu gehören auch Bürstenleisten an Kabeldurchführungen und Dichtungen zwischen Rack und Einhausung. Eine Blende kostet nur wenige Euro und wird ohne Werkzeug eingeklipst – eine der günstigsten Effizienzmaßnahmen überhaupt.`,
      en: `A **blanking panel** is a simple cover made of plastic or sheet metal. It closes empty rack units in the front of the rack. In this rack, panels sit in U1 to U6 and in the area U43 to U45.

The servers draw in cold air at the front and blow out warm air at the back. A hole in the front is a shortcut for the air:
- Warm exhaust air flows back to the front (**recirculation**). The servers above then draw in pre-heated air and become several kelvin warmer.
- Or cold air rushes unused into the hot aisle (**bypass**). It was cooled at great cost and cools nothing.

The consequences: the fans spin faster. Their power rises with the cube of the speed – 20 % more speed costs about 73 % more electricity. The cooling plant has to deliver more and colder air. Components age faster, and in the worst case the CPUs slow themselves down (**throttling**).

That is why the rule is: **every empty U gets closed.** This includes brush strips at cable entries and seals between the rack and the containment. A panel costs only a few euros and clips in without tools – one of the cheapest efficiency measures there is.`,
    },
    facts: {
      de: [["Im Hero-Rack", "U1–U6 und U43–U45"], ["Ohne Blende", "Rezirkulation und Bypass"], ["Lüfterleistung", "∝ Drehzahl³ (+20 % → +73 %)"], ["Kosten", "wenige Euro je Blende"], ["Montage", "werkzeuglos einklipsen"]],
      en: [["In the hero rack", "U1–U6 and U43–U45"], ["Without panel", "recirculation and bypass"], ["Fan power", "∝ speed³ (+20 % → +73 %)"], ["Cost", "a few euros per panel"], ["Installation", "tool-less, clip-in"]],
    },
    diagram: 'airflow',
    related: ['rack.overview', 'h1.coldAisle', 'h1.hotAisle', 'srv.fans', 'h1.reserve'],
  },
});

// -----------------------------------------------------------------------------
// Hero-Rack: Türen, Schienen · Server: CPU
// -----------------------------------------------------------------------------
Object.assign(hotspots, {
  'rack.door': {
    title: { de: "Gelochte Türen mit elektronischem Schloss", en: "Perforated doors with electronic locks" },
    subtitle: {
      de: "Luft muss hindurch – Unbefugte nicht.",
      en: "Air must get through – unauthorized people must not.",
    },
    body: {
      de: `Vorne und hinten hat das Rack **perforierte Türen**. Etwa 80 % der Fläche sind offen. So strömt die Luft fast ungehindert durch das Rack. Eine geschlossene Glastür würde die Server überhitzen.

Die Türen sind mit einem **elektronischen Schloss** gesichert. Das ist die innerste Schale der physischen Sicherheit, direkt am Gerät:
- Öffnen nur mit Ausweiskarte, oft zusätzlich mit PIN.
- Die Berechtigung gilt nur für die Racks im eigenen Arbeitsauftrag und nur für ein Zeitfenster. Das ist das Prinzip der **minimalen Rechte** (Least Privilege).
- Jedes Öffnen wird protokolliert: wer, wann, welches Rack.
- Ein **Türkontakt** meldet, wenn eine Tür zu lange offen steht oder ohne Berechtigung geöffnet wird.
- Die Sicherheitszentrale kann Türen nach Freigabe aus der Ferne öffnen. Für Notfälle liegt ein mechanischer Schlüssel im Tresor.

Warum so streng, obwohl schon Zaun, Schleuse und Hallentür gesichert sind? Wer am Rack steht, könnte Kabel abziehen, Datenträger entnehmen oder manipulierte Hardware einstecken. Gegen solche **Innentäter** helfen nur Zugriffsrechte und Protokolle auf jeder Ebene.

Die ISO 27001 verlangt das in den Maßnahmen A.7.2 („Physischer Zutritt“) und A.7.3. Im BSI IT-Grundschutz findest du es im Baustein INF.2.`,
      en: `The rack has **perforated doors** at the front and back. About 80 % of the surface is open. This lets the air flow through the rack almost unhindered. A closed glass door would overheat the servers.

The doors are secured with an **electronic lock**. This is the innermost layer of physical security, right at the device:
- Opening only with a badge, often with an additional PIN.
- The permission only applies to the racks in your own work order and only for a time window. This is the principle of **least privilege**.
- Every opening is logged: who, when, which rack.
- A **door contact** reports when a door stays open too long or is opened without permission.
- After approval, the security control room can open doors remotely. For emergencies, a mechanical key is kept in a safe.

Why so strict, even though the fence, mantrap and hall door are already secured? Someone standing at the rack could unplug cables, remove storage media or insert manipulated hardware. Only access rights and logs at every level help against such **insiders**.

ISO 27001 requires this in controls A.7.2 ("physical entry") and A.7.3. In BSI IT-Grundschutz you will find it in module INF.2.`,
    },
    facts: {
      de: [["Offene Fläche", "≈ 80 % (perforiert)"], ["Schloss", "Ausweiskarte + PIN"], ["Rechte", "nur laut Arbeitsauftrag, zeitlich begrenzt"], ["Überwachung", "Türkontakt, Protokoll jeder Öffnung"], ["Notfall", "mechanischer Schlüssel im Tresor"]],
      en: [["Open area", "≈ 80 % (perforated)"], ["Lock", "badge + PIN"], ["Permissions", "only per work order, time-limited"], ["Monitoring", "door contact, every opening logged"], ["Emergency", "mechanical key kept in a safe"]],
    },
    diagram: 'airflow',
    related: ['rack.overview', 'sec.mantrap', 'sec.control', 'h1.coldAisle'],
  },

  'rack.rails': {
    title: { de: "Schienen & Hot-Swap: Service ohne Ausfall", en: "Rails & hot-swap: service without downtime" },
    subtitle: {
      de: "Server gleiten auf Teleskopschienen aus dem Rack – viele Teile tauschst du im laufenden Betrieb.",
      en: "Servers slide out of the rack on telescopic rails – many parts can be swapped while running.",
    },
    body: {
      de: `Die Server liegen nicht einfach auf Blechen. Sie hängen in **Teleskopschienen**, die werkzeuglos in die quadratischen Löcher (9,5 mm) der senkrechten Rack-Profile einrasten. So kannst du einen Server wie eine Schublade nach vorne herausziehen und von oben öffnen.

Viele Teile sind **Hot-Swap**-fähig. Du tauschst sie also im laufenden Betrieb:
- die SSDs vorne
- die Netzteile hinten (eins arbeitet weiter, während du das andere tauschst)
- bei vielen Modellen auch die Lüfter

Für Arbeitsspeicher, CPU oder Mainboard muss der Server dagegen ausgeschaltet werden. In der Cloud ist das kein Problem: Vorher werden seine VMs per **Live-Migration** auf andere Server verschoben. Erst wenn der Server leer ist, schaltet der Techniker ihn ab. Die Kunden merken davon nichts.

Sicherheitsregeln:
- Zieh nie mehr als ein Gerät gleichzeitig heraus. Ein Rack mit mehreren ausgezogenen Servern kann nach vorne kippen.
- Schwere Geräte nur mit Lift oder zu zweit einbauen.

Übrigens: Manche Hyperscaler nutzen statt 19 Zoll das offene Format **Open Rack** des Open Compute Project (OCP). Es ist 21 Zoll breit und hat etwas höhere Einheiten (48 mm). Das Prinzip ist dasselbe.`,
      en: `The servers do not simply sit on metal shelves. They hang in **telescopic rails** that snap tool-free into the square holes (9.5 mm) of the vertical rack posts. This lets you pull a server forward like a drawer and open it from the top.

Many parts are **hot-swappable**. You replace them while the server keeps running:
- the SSDs at the front
- the power supplies at the back (one keeps working while you swap the other)
- on many models, the fans as well

For memory, CPU or mainboard, however, the server must be switched off. In the cloud this is no problem: first, its VMs are moved to other servers by **live migration**. Only when the server is empty does the technician switch it off. Customers do not notice anything.

Safety rules:
- Never pull out more than one device at a time. A rack with several extended servers can tip forward.
- Install heavy devices only with a lift or with two people.

By the way: some hyperscalers use the open format **Open Rack** of the Open Compute Project (OCP) instead of 19 inches. It is 21 inches wide and has slightly taller units (48 mm). The principle is the same.`,
    },
    facts: {
      de: [["Befestigung", "Teleskopschienen, werkzeuglos"], ["Lochraster", "quadratisch, 9,5 mm"], ["Hot-Swap", "SSDs, Netzteile, oft Lüfter"], ["Tausch nur ausgeschaltet", "RAM, CPU, Mainboard (nach Live-Migration)"], ["Alternative", "Open Rack (OCP): 21 Zoll, 48 mm je Einheit"]],
      en: [["Mounting", "telescopic rails, tool-less"], ["Hole pattern", "square, 9.5 mm"], ["Hot-swap", "SSDs, power supplies, often fans"], ["Swap only when off", "RAM, CPU, mainboard (after live migration)"], ["Alternative", "Open Rack (OCP): 21 inches, 48 mm per unit"]],
    },
    diagram: 'rackElevation',
    related: ['rack.server', 'ops.workbench', 'h1.safety', 'srv.psu'],
  },

  'srv.cpu': {
    title: { de: "Prozessoren: 2 × 96 Kerne", en: "Processors: 2 × 96 cores" },
    subtitle: {
      de: "Zwei CPU-Sockel unter großen Kühlkörpern – das Rechenherz des Servers.",
      en: "Two CPU sockets under large heatsinks – the computing heart of the server.",
    },
    body: {
      de: `Unter den beiden großen Kühlkörpern sitzen zwei **CPUs** (Central Processing Units). Jede hat z. B. 96 Kerne. Zusammen sind das 192 Kerne – zwölfmal so viele wie in einem High-End-PC mit 16 Kernen. Mit **SMT** (Simultaneous Multithreading) bearbeitet jeder Kern zwei Threads gleichzeitig. Der Server stellt also 384 Threads bereit. In der Cloud entspricht ein Thread meist einer **vCPU** (virtuellen CPU), die du als Kunde buchst.

Wichtige Eigenschaften:
- **Architektur**: meist x86-64 (z. B. AMD EPYC oder Intel Xeon). Immer mehr Hyperscaler setzen zusätzlich eigene ARM-Prozessoren ein, weil sie pro Watt oft effizienter sind.
- **Wärme**: Jede CPU gibt je nach Modell 250 bis 400 W ab (**TDP**, Thermal Design Power). Im flachen 1-HE-Gehäuse verteilen Heatpipes die Wärme auf viele dünne Kühlrippen.
- **NUMA**: Jede CPU hat ihren eigenen Arbeitsspeicher. Der Zugriff auf den Speicher der anderen CPU läuft über eine Verbindung zwischen den Sockeln und ist etwas langsamer. Der Hypervisor legt eine VM deshalb möglichst auf eine CPU und deren Speicher.
- **PCIe 5.0**: Über viele PCIe-Lanes binden die CPUs SSDs und Netzwerkkarte direkt an.

Damit der Server im Rack-Budget bleibt, kann der BMC die Leistung begrenzen (**Power Capping**).`,
      en: `Under the two large heatsinks sit two **CPUs** (central processing units). Each has e.g. 96 cores. Together that makes 192 cores – twelve times as many as in a high-end PC with 16 cores. With **SMT** (simultaneous multithreading), each core processes two threads at once. So the server provides 384 threads. In the cloud, one thread usually corresponds to one **vCPU** (virtual CPU) that you book as a customer.

Important properties:
- **Architecture**: usually x86-64 (e.g. AMD EPYC or Intel Xeon). More and more hyperscalers also use their own ARM processors, because they are often more efficient per watt.
- **Heat**: depending on the model, each CPU gives off 250 to 400 W (**TDP**, thermal design power). In the flat 1U chassis, heat pipes spread the heat across many thin cooling fins.
- **NUMA**: each CPU has its own memory. Accessing the other CPU's memory goes through a link between the sockets and is somewhat slower. The hypervisor therefore places a VM on one CPU and its memory whenever possible.
- **PCIe 5.0**: through many PCIe lanes, the CPUs connect SSDs and the network card directly.

To keep the server within the rack budget, the BMC can limit its power (**power capping**).`,
    },
    facts: {
      de: [["Sockel", "2"], ["Kerne / Threads", "2 × 96 = 192 / 384"], ["TDP je CPU", "≈ 250–400 W"], ["Architektur", "x86-64 oder ARM"], ["Anbindung", "PCIe 5.0, NUMA (2 Knoten)"]],
      en: [["Sockets", "2"], ["Cores / threads", "2 × 96 = 192 / 384"], ["TDP per CPU", "≈ 250–400 W"], ["Architecture", "x86-64 or ARM"], ["Interconnect", "PCIe 5.0, NUMA (2 nodes)"]],
    },
    diagram: 'serverTop',
    related: ['srv.ram', 'srv.board', 'srv.fans', 'h1.computeRow', 'srv.bmc'],
  },
});

// -----------------------------------------------------------------------------
// Server: RAM, SSD, Netzwerkkarte
// -----------------------------------------------------------------------------
Object.assign(hotspots, {
  'srv.ram': {
    title: { de: "Arbeitsspeicher: 1,5 TB DDR5 mit ECC", en: "Memory: 1.5 TB of DDR5 with ECC" },
    subtitle: {
      de: "24 Speicherriegel links und rechts der CPUs – schnell und fehlerkorrigierend.",
      en: "24 memory modules on both sides of the CPUs – fast and error-correcting.",
    },
    body: {
      de: `Links und rechts neben den CPUs stecken 24 Speicherriegel (**DIMMs**, Dual Inline Memory Modules) mit je 64 GB. Zusammen sind das 1,5 TB Arbeitsspeicher – etwa 50-mal so viel wie in einem PC mit 32 GB.

Die Riegel sind **DDR5-RDIMMs mit ECC**:
- **RDIMM** (Registered DIMM): Ein Puffer-Chip auf dem Modul entlastet den Speicher-Controller. So laufen viele große Module stabil.
- **ECC** (Error Correction Code): Zu den Datenbits speichert das Modul zusätzliche Prüfbits (bei DDR5 acht Prüfbits je 32 Datenbits). Ein einzelnes gekipptes Bit wird automatisch korrigiert, Mehrfachfehler werden erkannt. Bits kippen z. B. durch kosmische Strahlung. Bei 10.000 Servern mit je 1,5 TB passiert das ständig.
- **Kanäle**: Jede CPU hat 12 Speicherkanäle mit je einem Riegel. Bei 6.400 MT/s schafft ein Kanal rund 51 GB/s, eine CPU also über 600 GB/s.

Der BMC zählt die korrigierten Fehler. Steigt ihre Zahl bei einem Riegel, wird er vorsorglich getauscht – bevor ein nicht korrigierbarer Fehler eine VM abstürzen lässt.

In der Cloud ist RAM oft die knappste Ressource. Rechenzeit lässt sich zwischen VMs aufteilen, Arbeitsspeicher kaum. Deshalb bestimmt meist der RAM, wie viele VMs auf einen Server passen.`,
      en: `To the left and right of the CPUs sit 24 memory modules (**DIMMs**, dual inline memory modules) of 64 GB each. Together that makes 1.5 TB of main memory – about 50 times as much as in a PC with 32 GB.

The modules are **DDR5 RDIMMs with ECC**:
- **RDIMM** (registered DIMM): a buffer chip on the module relieves the memory controller. This keeps many large modules running stably.
- **ECC** (error correction code): in addition to the data bits, the module stores extra check bits (with DDR5, eight check bits per 32 data bits). A single flipped bit is corrected automatically, multiple-bit errors are detected. Bits flip e.g. due to cosmic radiation. With 10,000 servers of 1.5 TB each, this happens all the time.
- **Channels**: each CPU has 12 memory channels with one module each. At 6,400 MT/s, one channel delivers about 51 GB/s, so one CPU gets more than 600 GB/s.

The BMC counts the corrected errors. If their number rises on a module, it is replaced as a precaution – before an uncorrectable error crashes a VM.

In the cloud, RAM is often the scarcest resource. Computing time can be shared between VMs, memory hardly. That is why RAM usually determines how many VMs fit on a server.`,
    },
    facts: {
      de: [["Bestückung", "24 × 64 GB = 1,5 TB"], ["Typ", "DDR5-RDIMM mit ECC"], ["Kanäle", "12 je CPU, 1 Riegel pro Kanal"], ["Bandbreite", "≈ 51 GB/s je Kanal, > 600 GB/s je CPU"], ["Fehlerschutz", "ECC: 8 Prüfbits je 32 Datenbits"]],
      en: [["Population", "24 × 64 GB = 1.5 TB"], ["Type", "DDR5 RDIMM with ECC"], ["Channels", "12 per CPU, 1 module per channel"], ["Bandwidth", "≈ 51 GB/s per channel, > 600 GB/s per CPU"], ["Error protection", "ECC: 8 check bits per 32 data bits"]],
    },
    diagram: 'serverTop',
    related: ['srv.cpu', 'srv.bmc', 'h1.computeRow', 'ops.spares'],
  },

  'srv.ssd': {
    title: { de: "NVMe-SSDs im Format E1.S", en: "NVMe SSDs in E1.S form factor" },
    subtitle: {
      de: "Acht schmale Flash-Laufwerke vorne – schnell, tauschbar, verschlüsselt.",
      en: "Eight slim flash drives at the front – fast, swappable, encrypted.",
    },
    body: {
      de: `Vorne stecken acht schmale **SSDs** (Solid State Drives) im Format **E1.S**. Das ist ein Standard speziell für Rechenzentren (EDSFF). Die Laufwerke sind nur gut 3 cm breit, lassen sich gut kühlen und im Betrieb tauschen (Hot-Swap). Jedes fasst z. B. 7,68 TB, zusammen also rund 61 TB.

Die SSDs sprechen **NVMe** (Non-Volatile Memory Express). Dieses Protokoll verbindet den Flash-Speicher direkt über PCIe mit der CPU – ohne alten SATA- oder SAS-Controller dazwischen. Mit PCIe 5.0 x4 liest eine SSD bis zu etwa 14 GB/s und schafft über eine Million Zugriffe pro Sekunde (**IOPS**). Eine Festplatte schafft nur 100 bis 200.

Die Cloud nutzt diese SSDs als schnellen lokalen Speicher für VMs, Datenbanken und Caches.

Flash-Zellen nutzen sich beim Schreiben ab. Die Angabe **DWPD** (Drive Writes Per Day) sagt, wie oft du eine SSD pro Tag komplett beschreiben darfst – typisch 1 bis 3, und das fünf Jahre lang.

Datenschutz: Die SSDs verschlüsseln alles selbst (**Self-Encrypting Drive**). Wird der Schlüssel gelöscht, sind die Daten in Sekunden unlesbar (**Crypto Erase**). Defekte SSDs verlassen das Gebäude trotzdem nie – sie werden geschreddert.`,
      en: `At the front sit eight slim **SSDs** (solid state drives) in the **E1.S** form factor. This is a standard made especially for data centers (EDSFF). The drives are just over 3 cm wide, easy to cool and can be swapped during operation (hot-swap). Each holds e.g. 7.68 TB, so about 61 TB in total.

The SSDs speak **NVMe** (Non-Volatile Memory Express). This protocol connects the flash memory directly to the CPU via PCIe – without an old SATA or SAS controller in between. With PCIe 5.0 x4, one SSD reads up to about 14 GB/s and handles more than a million accesses per second (**IOPS**). A hard disk manages only 100 to 200.

The cloud uses these SSDs as fast local storage for VMs, databases and caches.

Flash cells wear out when they are written. The rating **DWPD** (drive writes per day) tells you how often you may completely overwrite an SSD per day – typically 1 to 3, for five years.

Data protection: the SSDs encrypt everything themselves (**self-encrypting drive**). If the key is deleted, the data becomes unreadable within seconds (**crypto erase**). Even so, defective SSDs never leave the building – they are shredded.`,
    },
    facts: {
      de: [["Anzahl", "8 × E1.S, Hot-Swap"], ["Kapazität", "z. B. 8 × 7,68 TB ≈ 61 TB"], ["Schnittstelle", "NVMe über PCIe 5.0 x4"], ["Leistung je SSD", "bis ≈ 14 GB/s, > 1 Mio. IOPS"], ["Sicherheit", "Selbstverschlüsselung, Crypto Erase"]],
      en: [["Quantity", "8 × E1.S, hot-swap"], ["Capacity", "e.g. 8 × 7.68 TB ≈ 61 TB"], ["Interface", "NVMe over PCIe 5.0 x4"], ["Performance per SSD", "up to ≈ 14 GB/s, > 1 million IOPS"], ["Security", "self-encryption, crypto erase"]],
    },
    diagram: 'serverTop',
    related: ['srv.board', 'h1.storageRow', 'ops.destruction', 'ops.spares'],
  },

  'srv.nic': {
    title: { de: "Netzwerkkarte: 100G-SmartNIC", en: "Network card: 100G SmartNIC" },
    subtitle: {
      de: "Eine einzige 100-Gbit/s-Verbindung – mit eigenem kleinen Computer an Bord.",
      en: "A single 100 Gbit/s link – with its own small computer on board.",
    },
    body: {
      de: `Hinten im Server sitzt eine Netzwerkkarte im Standardformat **OCP NIC 3.0** mit einem 100-Gbit/s-Port. Ein kurzes Kupferkabel (**DAC**, Direct Attach Copper) verbindet sie mit dem ToR-Switch oben im Rack. 100 Gbit/s sind 12,5 GB pro Sekunde: Eine 50-GB-Datei wäre in 4 Sekunden übertragen.

Es ist keine einfache Karte, sondern eine **SmartNIC** mit eigenen Prozessorkernen und Beschleunigern. Sie übernimmt Aufgaben, die sonst die CPU belasten würden:
- **virtuelles Switching**: Pakete auf die VMs verteilen und in Overlay-Netze (z. B. VXLAN) kapseln, damit jeder Kunde sein eigenes, getrenntes Netz hat
- **Firewall-Regeln** (Security Groups) direkt auf der Karte
- **Verschlüsselung** des Datenverkehrs
- **Storage-Zugriff** über das Netz (NVMe over Fabrics)

Sehr leistungsfähige SmartNICs heißen auch **DPU** (Data Processing Unit). Die Cloud-Steuerung läuft auf der Karte und ist so vom Kundensystem getrennt. Darum kann ein Kunde sogar einen ganzen Server ohne Hypervisor mieten (**Bare Metal**).

Im OSI-Modell arbeitet die Karte auf Schicht 1 und 2, mit ihren Zusatzfunktionen bis Schicht 4.

Auffällig: Der Server hat nur **einen** Datenanschluss. Fällt der ToR-Switch aus, ist das ganze Rack offline. Hyperscaler lösen das in der Software, indem sie jede Anwendung auf viele Racks verteilen.`,
      en: `At the back of the server sits a network card in the standard **OCP NIC 3.0** form factor with one 100 Gbit/s port. A short copper cable (**DAC**, direct attach copper) connects it to the ToR switch at the top of the rack. 100 Gbit/s equals 12.5 GB/s: a 50 GB file takes just 4 seconds.

This is not a simple card but a **SmartNIC** with its own processor cores and accelerators. It takes over tasks that would otherwise load the CPU:
- **virtual switching**: distributing packets to the VMs and encapsulating them in overlay networks (e.g. VXLAN), so every customer has their own separate network
- **firewall rules** (security groups) directly on the card
- **encryption** of network traffic
- **storage access** over the network (NVMe over Fabrics)

Very powerful SmartNICs are also called **DPUs** (data processing units). The cloud control software runs on the card and is therefore separated from the customer's system. That is why a customer can even rent an entire server without a hypervisor (**bare metal**).

In the OSI model the card works on layers 1 and 2, with its extra functions up to layer 4.

Notice: the server has only **one** data connection. If the ToR switch fails, the whole rack is offline. Hyperscalers solve this in software by spreading every application across many racks.`,
    },
    facts: {
      de: [["Format", "OCP NIC 3.0, PCIe 5.0"], ["Port", "1 × 100 Gbit/s (DAC zum ToR)"], ["Offloads", "vSwitch, VXLAN, Firewall, Krypto, NVMe-oF"], ["Management", "getrennt über den BMC (1 Gbit/s)"], ["Redundanz", "per Software: Verteilung über viele Racks"]],
      en: [["Form factor", "OCP NIC 3.0, PCIe 5.0"], ["Port", "1 × 100 Gbit/s (DAC to ToR)"], ["Offloads", "vSwitch, VXLAN, firewall, crypto, NVMe-oF"], ["Management", "separate via the BMC (1 Gbit/s)"], ["Redundancy", "in software: spread across many racks"]],
    },
    diagram: 'osiDc',
    related: ['rack.tor', 'rack.cabling', 'srv.bmc', 'h1.leafSpine', 'core.lb'],
  },
});

// -----------------------------------------------------------------------------
// Server: Netzteile, Lüfter, BMC
// -----------------------------------------------------------------------------
Object.assign(hotspots, {
  'srv.psu': {
    title: { de: "Netzteile: zweimal 1.200 W, Titanium", en: "Power supplies: 2 × 1,200 W, Titanium" },
    subtitle: {
      de: "Zwei Netzteile an zwei getrennten Strompfaden – fällt einer aus, läuft der Server weiter.",
      en: "Two power supplies on two separate power paths – if one fails, the server keeps running.",
    },
    body: {
      de: `Hinten im Server stecken zwei **Netzteile** (PSU, Power Supply Unit) mit je 1.200 W. Sie wandeln die 230 V Wechselspannung aus der Rack-PDU in die 12 V Gleichspannung, die das Mainboard braucht.

**Redundanz A/B**: Netzteil 1 hängt an PDU A (orange), Netzteil 2 an PDU B (violett). Beide Pfade kommen über getrennte Stromschienen, USVs und Trafos. Jedes Netzteil kann den Server allein versorgen. Fällt Pfad A aus, übernimmt Netzteil 2 sofort die ganze Last. Das nennt man **1+1-Redundanz**. Ein defektes Netzteil tauschst du im laufenden Betrieb.

**Effizienz**: Die Netzteile erfüllen **80 PLUS Titanium**, bei halber Last also mindestens 96 % Wirkungsgrad. Der Rest wird zu Wärme. Ein Rechenbeispiel: Bei 400 W Last verliert ein 96-%-Netzteil rund 17 W, ein einfaches 90-%-Netzteil rund 44 W. Der Unterschied von 28 W wirkt klein. Bei 10.000 Servern sind das aber rund 280 kW – etwa 2.400 MWh im Jahr, plus die Energie, um diese Wärme wegzukühlen.

Im Normalbetrieb teilen sich beide Netzteile die Last und laufen nur mit rund 17 % ihrer Leistung. Manche Server schalten deshalb ein Netzteil in Bereitschaft (**Cold Redundancy**). Das andere arbeitet dann in einem effizienteren Bereich.`,
      en: `At the back of the server sit two **power supplies** (PSU, power supply unit) of 1,200 W each. They convert the 230 V AC from the rack PDU into the 12 V DC that the mainboard needs.

**A/B redundancy**: power supply 1 is connected to PDU A (orange), power supply 2 to PDU B (violet). Both paths come through separate busways, UPS systems and transformers. Each power supply can supply the server on its own. If path A fails, power supply 2 immediately takes over the entire load. This is called **1+1 redundancy**. A defective power supply can be swapped during operation.

**Efficiency**: the power supplies meet **80 PLUS Titanium**, so at half load they reach at least 96 % efficiency. The rest turns into heat. An example calculation: at a 400 W load, a 96 % power supply loses about 17 W, a simple 90 % power supply about 44 W. The difference of 28 W looks small. But with 10,000 servers it adds up to about 280 kW – roughly 2,400 MWh per year, plus the energy to cool that heat away.

In normal operation both power supplies share the load and run at only about 17 % of their capacity. Some servers therefore put one power supply on standby (**cold redundancy**). The other one then works in a more efficient range.`,
    },
    facts: {
      de: [["Netzteile", "2 × 1.200 W, Hot-Swap"], ["Redundanz", "1+1 an PDU A und PDU B"], ["Effizienz", "80 PLUS Titanium: ≥ 96 % bei 50 % Last"], ["Wandlung", "230 V AC → 12 V DC"], ["Rechenbeispiel", "10.000 × 28 W ≈ 280 kW Unterschied"]],
      en: [["Power supplies", "2 × 1,200 W, hot-swap"], ["Redundancy", "1+1 on PDU A and PDU B"], ["Efficiency", "80 PLUS Titanium: ≥ 96 % at 50 % load"], ["Conversion", "230 V AC → 12 V DC"], ["Example", "10,000 × 28 W ≈ 280 kW difference"]],
    },
    diagram: 'power2N',
    related: ['rack.pdu', 'h1.busway', 'el.ups', 'el.overview', 'srv.board'],
  },

  'srv.fans': {
    title: { de: "Lüfter: acht Doppelrotoren", en: "Fans: eight dual-rotor units" },
    subtitle: {
      de: "Sie ziehen pro Server rund 80 m³ Luft pro Stunde von vorne nach hinten.",
      en: "Per server they pull about 80 m³ of air per hour from front to back.",
    },
    body: {
      de: `Quer durch den Server sitzt eine Reihe aus acht **Lüftern**. Jeder hat zwei hintereinanderliegende Rotoren, die gegenläufig drehen (**Doppelrotor**). Das erzeugt mehr Druck. Den braucht man, weil die Luft durch das enge 1-HE-Gehäuse und die dichten Kühlrippen gepresst wird. Bei Bedarf drehen die kleinen Lüfter mit über 20.000 Umdrehungen pro Minute.

Die Luft strömt immer **von vorne nach hinten** (Front-to-Back): kalt aus dem Kaltgang hinein, warm in den Warmgang hinaus.

Wie viel Luft braucht ein Server? Luftstrom = Leistung ÷ (Dichte × Wärmekapazität × Temperaturdifferenz). Bei 400 W und 15 K Erwärmung ergibt das 400 W ÷ (1,2 kg/m³ × 1.005 J/(kg·K) × 15 K) ≈ 0,022 m³/s, also rund 80 m³ pro Stunde. Für das ganze Rack mit 15 kW sind es rund 3.000 m³/h.

**Regelung**: Der BMC liest Dutzende Temperatursensoren und regelt die Drehzahl über ein PWM-Signal. Die Lüfterleistung steigt mit der dritten Potenz der Drehzahl: Doppelte Drehzahl braucht achtmal so viel Strom.

**Redundanz (N+1)**: Fällt ein Rotor aus, drehen die anderen schneller. Der Server läuft weiter und meldet den Defekt. Bei vielen Modellen tauschst du den Lüfter im laufenden Betrieb.`,
      en: `A row of eight **fans** runs across the server. Each has two rotors one behind the other that spin in opposite directions (**dual rotor**). This creates more pressure. It is needed because the air is forced through the narrow 1U chassis and the dense cooling fins. When needed, the small fans spin at more than 20,000 revolutions per minute.

The air always flows **from front to back** (front-to-back): in cold from the cold aisle, out warm into the hot aisle.

How much air does a server need? Airflow = power ÷ (density × heat capacity × temperature difference). At 400 W and a 15 K temperature rise this gives 400 W ÷ (1.2 kg/m³ × 1,005 J/(kg·K) × 15 K) ≈ 0.022 m³/s, i.e. about 80 m³ per hour. For the whole rack with 15 kW it is about 3,000 m³/h.

**Control**: the BMC reads dozens of temperature sensors and controls the speed via a PWM signal. Fan power rises with the cube of the speed: double the speed needs eight times the power.

**Redundancy (N+1)**: if one rotor fails, the others spin faster. The server keeps running and reports the defect. On many models you replace the fan while the server is running.`,
    },
    facts: {
      de: [["Anzahl", "8 Doppelrotor-Lüfter"], ["Richtung", "Front-to-Back"], ["Luftmenge", "≈ 80 m³/h je Server, ≈ 3.000 m³/h je Rack"], ["Regelung", "BMC über PWM, nach Temperatur"], ["Redundanz", "N+1, oft Hot-Swap"]],
      en: [["Quantity", "8 dual-rotor fans"], ["Direction", "front-to-back"], ["Airflow", "≈ 80 m³/h per server, ≈ 3,000 m³/h per rack"], ["Control", "BMC via PWM, based on temperature"], ["Redundancy", "N+1, often hot-swap"]],
    },
    diagram: 'airflow',
    related: ['rack.blanking', 'h1.coldAisle', 'h1.hotAisle', 'srv.bmc', 'cool.fanWall'],
  },

  'srv.bmc': {
    title: { de: "BMC: der Fernwartungs-Computer im Server", en: "BMC: the remote management computer in the server" },
    subtitle: {
      de: "Ein eigener kleiner Rechner steuert den Server – sogar wenn dieser ausgeschaltet ist.",
      en: "A separate small computer controls the server – even when it is switched off.",
    },
    body: {
      de: `Auf dem Mainboard sitzt ein kleiner Zusatzrechner: der **BMC** (Baseboard Management Controller). Er hat einen eigenen ARM-Prozessor, eigene Firmware (oft das offene OpenBMC) und einen eigenen 1-Gbit/s-Netzwerkanschluss. Der führt zum OOB-Switch, also in ein vom Kundennetz getrenntes **Management-Netz** (Out-of-Band). Der BMC läuft, sobald Strom anliegt – auch wenn der Server aus ist.

Was der BMC kann:
- Server ein- und ausschalten oder neu starten
- Bild und Tastatur übers Netz bereitstellen (Remote-Konsole)
- Sensoren auslesen: Temperaturen, Lüfter, Spannungen, Leistung
- Fehler protokollieren, z. B. korrigierte RAM-Fehler
- Firmware aktualisieren und die Leistung begrenzen (Power Capping)

Für die Steuerung gibt es zwei Schnittstellen. **IPMI** stammt von 1998, nutzt UDP-Port 623 und hat bekannte Sicherheitsschwächen. Der moderne Standard heißt **Redfish** (von der DMTF): eine REST-API über HTTPS mit JSON-Daten. Ein Beispiel: GET /redfish/v1/Systems/1 liefert den Zustand des Servers. Das lässt sich leicht automatisieren – wichtig bei Zehntausenden Servern.

Wer den BMC kontrolliert, kontrolliert den ganzen Server. Deshalb gilt: Management-Netz strikt trennen, kein Internetzugang, starke Authentifizierung, keine Standardpasswörter und nur signierte Firmware.`,
      en: `On the mainboard sits a small extra computer: the **BMC** (baseboard management controller). It has its own ARM processor, its own firmware (often the open-source OpenBMC) and its own 1 Gbit/s network port. That port leads to the OOB switch, i.e. into a **management network** separated from the customer network (out-of-band). The BMC runs as soon as power is applied – even when the server is off.

What the BMC can do:
- switch the server on and off or restart it
- provide screen and keyboard over the network (remote console)
- read sensors: temperatures, fans, voltages, power
- log errors, e.g. corrected RAM errors
- update firmware and limit power (power capping)

There are two interfaces for control. **IPMI** dates from 1998, uses UDP port 623 and has known security weaknesses. The modern standard is called **Redfish** (by the DMTF): a REST API over HTTPS with JSON data. An example: GET /redfish/v1/Systems/1 returns the state of the server. This is easy to automate – important with tens of thousands of servers.

Whoever controls the BMC controls the whole server. That is why the rules are: strictly separate the management network, no internet access, strong authentication, no default passwords and only signed firmware.`,
    },
    facts: {
      de: [["Hardware", "eigener ARM-Chip, eigene Firmware"], ["Netz", "1 Gbit/s zum OOB-Switch (Out-of-Band)"], ["Schnittstellen", "Redfish (REST, HTTPS, JSON), IPMI (veraltet)"], ["Funktionen", "Ein/Aus, Konsole, Sensoren, Logs, Updates"], ["Schutz", "getrenntes Netz, MFA, signierte Firmware"]],
      en: [["Hardware", "own ARM chip, own firmware"], ["Network", "1 Gbit/s to the OOB switch (out-of-band)"], ["Interfaces", "Redfish (REST, HTTPS, JSON), IPMI (outdated)"], ["Functions", "power on/off, console, sensors, logs, updates"], ["Protection", "separate network, MFA, signed firmware"]],
    },
    diagram: 'serverTop',
    related: ['rack.oob', 'core.oob', 'srv.board', 'ops.dcim', 'srv.fans'],
  },
});

// -----------------------------------------------------------------------------
// Server: Mainboard · KI-Halle: Überblick, GPU-Rack
// -----------------------------------------------------------------------------
Object.assign(hotspots, {
  'srv.board': {
    title: { de: "Mainboard, PCIe & Vertrauensanker", en: "Mainboard, PCIe & root of trust" },
    subtitle: {
      de: "Die Hauptplatine verbindet alles – und prüft beim Start, ob die Firmware echt ist.",
      en: "The mainboard connects everything – and checks at boot whether the firmware is genuine.",
    },
    body: {
      de: `Das **Mainboard** (Hauptplatine) verbindet alle Bauteile: die beiden CPU-Sockel, 24 Speichersteckplätze, die Anschlüsse für SSDs und Netzwerkkarte sowie den BMC.

Die wichtigste Datenautobahn ist **PCIe 5.0** (Peripheral Component Interconnect Express). Eine Lane überträgt rund 4 GB/s pro Richtung, ein x16-Steckplatz also etwa 64 GB/s. Die nächste Generation PCIe 6.0 verdoppelt das noch einmal.

Gestartet wird nicht von den Daten-SSDs, sondern von zwei kleinen **M.2-SSDs**. Sie spiegeln sich gegenseitig (RAID 1). Fällt eine aus, startet der Server von der anderen.

Besonders wichtig ist die Sicherheit beim Start:
- Ein **Hardware Root of Trust** (Vertrauensanker) ist ein eigener Sicherheitschip. Er prüft die Signatur der Firmware (UEFI und BMC), bevor sie startet. Manipulierte Firmware wird blockiert.
- Das **TPM 2.0** (Trusted Platform Module) misst jeden Startschritt und speichert die Prüfsummen in besonderen Registern. Außerdem bewahrt es Schlüssel sicher auf.
- Bei der **Remote Attestation** weist der Server der Cloud-Steuerung nach, dass er unverändert gestartet ist. Erst dann bekommt er Kunden-VMs.

So schützt der Betreiber auch die **Lieferkette**: Ein Server, der auf dem Transport manipuliert wurde, fällt auf. Offene Projekte wie Caliptra machen solche Sicherheitschips überprüfbar.`,
      en: `The **mainboard** (motherboard) connects all components: the two CPU sockets, 24 memory slots, the connections for SSDs and network card, and the BMC.

The most important data highway is **PCIe 5.0** (Peripheral Component Interconnect Express). One lane transfers about 4 GB/s per direction, so an x16 slot carries about 64 GB/s. The next generation, PCIe 6.0, doubles this again.

The server does not boot from the data SSDs but from two small **M.2 SSDs**. They mirror each other (RAID 1). If one fails, the server boots from the other.

Security at boot time is especially important:
- A **hardware root of trust** is a separate security chip. It checks the signature of the firmware (UEFI and BMC) before it runs. Manipulated firmware is blocked.
- The **TPM 2.0** (trusted platform module) measures every boot step and stores the checksums in special registers. It also keeps keys safe.
- With **remote attestation**, the server proves to the cloud control system that it booted unmodified. Only then does it receive customer VMs.

This way the operator also protects the **supply chain**: a server that was tampered with during transport stands out. Open projects such as Caliptra make such security chips verifiable.`,
    },
    facts: {
      de: [["Bus", "PCIe 5.0: ≈ 4 GB/s je Lane, ≈ 64 GB/s bei x16"], ["Boot", "2 × M.2-SSD im RAID 1"], ["Sicherheitschip", "Hardware Root of Trust"], ["TPM", "2.0: Measured Boot, Schlüsselspeicher"], ["Nachweis", "Remote Attestation vor dem Einsatz"]],
      en: [["Bus", "PCIe 5.0: ≈ 4 GB/s per lane, ≈ 64 GB/s at x16"], ["Boot", "2 × M.2 SSD in RAID 1"], ["Security chip", "hardware root of trust"], ["TPM", "2.0: measured boot, key storage"], ["Proof", "remote attestation before use"]],
    },
    diagram: 'serverTop',
    related: ['srv.cpu', 'srv.bmc', 'srv.ssd', 'srv.nic', 'ops.staging'],
  },

  'h2.overview': {
    title: { de: "Datenhalle 2 – das KI-Cluster", en: "Data Hall 2 – the AI cluster" },
    subtitle: {
      de: "Gleiche Fläche wie Halle 1, aber fast doppelt so viel Leistung – gekühlt mit Wasser.",
      en: "Same area as Hall 1, but almost twice the power – cooled with water.",
    },
    body: {
      de: `Halle 2 ist genauso groß wie Halle 1: 40 × 34 m. Hier stehen aber keine Tausenden kleinen Server, sondern **GPU-Racks** für künstliche Intelligenz. Eine **GPU** (Graphics Processing Unit) hat Tausende einfache Rechenwerke und berechnet sehr viele Matrizen parallel – genau das brauchen neuronale Netze.

KI-Cluster erledigen zwei Aufgaben:
- **Training**: Ein Modell lernt aus riesigen Datenmengen. Dafür arbeiten Tausende GPUs wochenlang an **einer** Aufgabe und tauschen ständig Zwischenergebnisse aus.
- **Inferenz**: Das fertige Modell beantwortet Anfragen, z. B. für einen Chatbot. Jede Anfrage ist klein, aber es kommen Millionen davon.

Ein GPU-Rack braucht rund **120 kW** – achtmal so viel wie ein Rack in Halle 1. Die ganze Halle zieht über 8 MW. Mit Luft allein lässt sich diese Wärme nicht abführen: Ein Rack bräuchte rund 24.000 m³ Luft pro Stunde. Wasser nimmt pro Liter etwa 3.500-mal so viel Wärme auf wie Luft. Darum sitzen **Kühlplatten** direkt auf den Chips (Direct-to-Chip). Das Kühlwasser kommt mit etwa 32 °C und fließt mit rund 45 °C zurück. Diese warme Abwärme eignet sich gut für Fernwärme.

Die Halle hat zwei Netze: **Scale-up** (NVLink im Rack) und **Scale-out** (InfiniBand oder Ethernet mit RoCE zwischen den Racks).`,
      en: `Hall 2 is exactly as large as Hall 1: 40 × 34 m. But instead of thousands of small servers it holds **GPU racks** for artificial intelligence. A **GPU** (graphics processing unit) has thousands of simple arithmetic units and computes very many matrices in parallel – exactly what neural networks need.

AI clusters handle two tasks:
- **Training**: a model learns from huge amounts of data. Thousands of GPUs work on **one** task for weeks and constantly exchange intermediate results.
- **Inference**: the finished model answers requests, e.g. for a chatbot. Each request is small, but millions of them arrive.

A GPU rack needs about **120 kW** – eight times as much as a rack in Hall 1. The whole hall draws more than 8 MW. Air alone cannot remove this heat: one rack would need about 24,000 m³ of air per hour. Per liter, water absorbs about 3,500 times as much heat as air. That is why **cold plates** sit directly on the chips (direct-to-chip). The coolant arrives at about 32 °C and returns at about 45 °C. This warm waste heat is well suited for district heating.

The hall has two networks: **scale-up** (NVLink inside the rack) and **scale-out** (InfiniBand or Ethernet with RoCE between the racks).`,
    },
    facts: {
      de: [["Fläche", "40 × 34 m = 1.360 m²"], ["Leistung", "≈ 120 kW je GPU-Rack, > 8 MW gesamt"], ["Kühlung", "Direct-to-Chip, Wasser ≈ 32 °C → 45 °C"], ["Netze", "NVLink (Scale-up), InfiniBand/RoCE (Scale-out)"], ["Aufgaben", "Training und Inferenz"]],
      en: [["Area", "40 × 34 m = 1,360 m²"], ["Power", "≈ 120 kW per GPU rack, > 8 MW in total"], ["Cooling", "direct-to-chip, water ≈ 32 °C → 45 °C"], ["Networks", "NVLink (scale-up), InfiniBand/RoCE (scale-out)"], ["Tasks", "training and inference"]],
    },
    diagram: 'liquidCooling',
    related: ['h2.gpuRack', 'h2.cdu', 'h2.coldPlate', 'h2.scaleOut', 'h2.storage', 'cool.heatReuse'],
  },

  'h2.gpuRack': {
    title: { de: "GPU-Rack: ein Supercomputer im Schrank", en: "GPU rack: a supercomputer in a cabinet" },
    subtitle: {
      de: "72 GPUs, rund 120 kW und 1,4 t – das Rack arbeitet wie ein einziger riesiger Beschleuniger.",
      en: "72 GPUs, about 120 kW and 1.4 t – the rack works like one single giant accelerator.",
    },
    body: {
      de: `Dieses Rack ist ein **Rack-Scale-System**, z. B. nach dem Vorbild NVIDIA GB200 NVL72. Hier ist nicht der einzelne Server die Einheit, sondern das ganze Rack:
- **18 Compute-Trays**: Jedes Tray enthält 4 GPUs und 2 CPUs. Zusammen sind das 72 GPUs und 36 CPUs.
- **9 NVLink-Switch-Trays** in der Mitte: Sie verbinden alle 72 GPUs direkt miteinander.
- **Power-Shelves**: Sie wandeln Wechselstrom in Gleichstrom (48–54 V) und speisen eine Stromschiene im Rack.

Über **NVLink** hat jede GPU rund 1,8 TB/s Bandbreite zu den anderen GPUs im Rack (beide Richtungen zusammen). Das ist über 70-mal so viel wie der 100G-Anschluss eines Cloud-Servers. Dafür laufen hinten Tausende Kupferkabel. So arbeiten die 72 GPUs wie ein einziger großer Beschleuniger mit über 13 TB schnellem Speicher (**HBM**, High Bandwidth Memory).

Die Zahlen sind gewaltig:
- **Leistung**: rund 120 kW – so viel wie acht Racks in Halle 1
- **Gewicht**: rund 1,4 t – so viel wie ein Mittelklasseauto
- **Kühlung**: Wasser über Kühlplatten und Schnellkupplungen. Ohne Flüssigkühlung würden die Chips in Sekunden überhitzen.

Ein solches Rack kostet mehrere Millionen Euro. Darum zählen hier Verfügbarkeit und Auslastung jeder einzelnen GPU.`,
      en: `This rack is a **rack-scale system**, e.g. modeled on the NVIDIA GB200 NVL72. Here the unit is not the single server but the whole rack:
- **18 compute trays**: each tray contains 4 GPUs and 2 CPUs. Together that makes 72 GPUs and 36 CPUs.
- **9 NVLink switch trays** in the middle: they connect all 72 GPUs directly with each other.
- **Power shelves**: they convert alternating current into direct current (48–54 V) and feed a busbar inside the rack.

Via **NVLink**, every GPU has about 1.8 TB/s of bandwidth to the other GPUs in the rack (both directions combined). That is more than 70 times as much as the 100G port of a cloud server. Thousands of copper cables run at the back for this. This way the 72 GPUs work like one single large accelerator with more than 13 TB of fast memory (**HBM**, high bandwidth memory).

The numbers are enormous:
- **Power**: about 120 kW – as much as eight racks in Hall 1
- **Weight**: about 1.4 t – as much as a mid-size car
- **Cooling**: water through cold plates and quick disconnects. Without liquid cooling, the chips would overheat within seconds.

Such a rack costs several million euros. That is why availability and utilization of every single GPU matter here.`,
    },
    facts: {
      de: [["Beispiel", "z. B. NVIDIA GB200/GB300 NVL72"], ["Aufbau", "18 Compute-Trays, 9 NVLink-Switch-Trays"], ["GPUs / CPUs", "72 / 36"], ["Leistung", "≈ 120 kW"], ["Gewicht", "≈ 1,4 t"], ["NVLink", "≈ 1,8 TB/s je GPU"]],
      en: [["Example", "e.g. NVIDIA GB200/GB300 NVL72"], ["Layout", "18 compute trays, 9 NVLink switch trays"], ["GPUs / CPUs", "72 / 36"], ["Power", "≈ 120 kW"], ["Weight", "≈ 1.4 t"], ["NVLink", "≈ 1.8 TB/s per GPU"]],
    },
    diagram: 'liquidCooling',
    related: ['h2.nvlink', 'h2.coldPlate', 'h2.power', 'h2.cdu', 'h2.overview'],
  },
});

// -----------------------------------------------------------------------------
// KI-Halle: Speicher · Sicherheit: Empfang, Vereinzelung
// -----------------------------------------------------------------------------
Object.assign(hotspots, {
  'h2.storage': {
    title: { de: "Hochleistungsspeicher für KI", en: "High-performance storage for AI" },
    subtitle: {
      de: "Tausende GPUs wollen gleichzeitig Daten lesen – und regelmäßig Sicherungspunkte schreiben.",
      en: "Thousands of GPUs want to read data at the same time – and write checkpoints regularly.",
    },
    body: {
      de: `GPUs sind teuer. Warten sie auf Daten, verschwenden sie Geld und Strom. Darum hat das KI-Cluster einen eigenen **Hochleistungsspeicher**: Racks voller NVMe-SSDs (All-Flash), oft mit besonders dichten QLC-SSDs von über 60 TB pro Laufwerk.

Zwei Techniken machen ihn schnell:
- Ein **paralleles Dateisystem** (z. B. Lustre) verteilt jede Datei in Streifen über viele Speicherknoten. Tausende GPUs lesen gleichzeitig, ohne dass ein einzelner Server zum Flaschenhals wird. Zusammen schafft das System mehrere Terabyte pro Sekunde.
- **NVMe over Fabrics** (NVMe-oF) schickt NVMe-Befehle über das Netzwerk, z. B. per **RDMA** (Remote Direct Memory Access). Die Daten landen direkt im Speicher des Zielrechners, ohne Umweg über dessen CPU. Mit **GPUDirect Storage** landen sie sogar direkt im GPU-Speicher.

Was wird hier gespeichert?
- **Trainingsdaten**: Texte, Bilder, Videos – oft viele Petabyte. Sie liegen dauerhaft im günstigeren Objektspeicher und werden vor dem Training hierher geladen.
- **Checkpoints**: Das Cluster sichert regelmäßig den kompletten Zustand des Modells, oft viele Terabyte. Fällt eine GPU aus, geht das Training ab dem letzten Checkpoint weiter statt von vorn. Das Schreiben muss in Minuten fertig sein, sonst stehen alle GPUs still.

Speicher und Netz sind hier genauso wichtig wie die GPUs selbst.`,
      en: `GPUs are expensive. When they wait for data, they waste money and power. That is why the AI cluster has its own **high-performance storage**: racks full of NVMe SSDs (all-flash), often with especially dense QLC SSDs of more than 60 TB per drive.

Two techniques make it fast:
- A **parallel file system** (e.g. Lustre) spreads every file in stripes across many storage nodes. Thousands of GPUs read at the same time without any single server becoming a bottleneck. Together the system delivers several terabytes per second.
- **NVMe over Fabrics** (NVMe-oF) sends NVMe commands over the network, e.g. via **RDMA** (remote direct memory access). The data lands directly in the memory of the target machine, without a detour through its CPU. With **GPUDirect Storage** it even lands directly in GPU memory.

What is stored here?
- **Training data**: texts, images, videos – often many petabytes. It is kept permanently in cheaper object storage and loaded here before training.
- **Checkpoints**: the cluster regularly saves the complete state of the model, often many terabytes. If a GPU fails, training continues from the last checkpoint instead of starting over. Writing must finish within minutes, otherwise all GPUs stand idle.

Storage and network are just as important here as the GPUs themselves.`,
    },
    facts: {
      de: [["Medien", "All-Flash NVMe, QLC-SSDs > 60 TB"], ["Dateisystem", "parallel, z. B. Lustre"], ["Zugriff", "NVMe-oF über RDMA, GPUDirect Storage"], ["Durchsatz", "mehrere TB/s gesamt"], ["Aufgaben", "Trainingsdaten liefern, Checkpoints schreiben"]],
      en: [["Media", "all-flash NVMe, QLC SSDs > 60 TB"], ["File system", "parallel, e.g. Lustre"], ["Access", "NVMe-oF via RDMA, GPUDirect Storage"], ["Throughput", "several TB/s in total"], ["Tasks", "deliver training data, write checkpoints"]],
    },
    related: ['h2.scaleOut', 'h2.overview', 'h1.storageRow', 'srv.ssd'],
  },

  'sec.lobby': {
    title: { de: "Empfang: Wer bist du – und wer hat dich eingeladen?", en: "Reception: who are you – and who invited you?" },
    subtitle: {
      de: "Besucher kommen nur angemeldet, geprüft, unterwiesen und begleitet ins Gebäude.",
      en: "Visitors only enter the building registered, checked, briefed and escorted.",
    },
    body: {
      de: `Die Lobby ist der **einzige Eingang** für Menschen. Hier beginnt die Zutrittskontrolle für alle, die keinen eigenen Mitarbeiterausweis haben.

So läuft ein Besuch ab:
- **Voranmeldung**: Ein Mitarbeiter meldet dich vorher an (Name, Firma, Zweck, Zeitraum). Ohne Gastgeber kein Zutritt.
- **Identitätsprüfung**: Du zeigst deinen Personalausweis. Er wird geprüft, aber nach dem Prinzip der **Datensparsamkeit** (DSGVO) nicht einfach kopiert.
- **Geheimhaltungsvereinbarung** (NDA, Non-Disclosure Agreement): Du verpflichtest dich, nichts über Technik, Kunden und Sicherheitsmaßnahmen weiterzugeben.
- **Sicherheitsunterweisung**: Fluchtwege, Verhalten bei Alarm, Fotoverbot.
- **Besucherausweis**: gut sichtbar tragen; er gilt nur für bestimmte Bereiche und nur heute.
- **Begleitpflicht**: Du bewegst dich nur zusammen mit deinem Gastgeber durch das Gebäude.
- **Geräte**: Laptops und Datenträger werden registriert. So fällt auf, wenn beim Gehen etwas fehlt oder dazugekommen ist.

Am Ende gibst du den Ausweis zurück. Die Besucherdaten werden nach einer festgelegten Frist gelöscht.

Diese Regeln findest du in der ISO 27001 (Maßnahme A.7.2) und im BSI-Baustein INF.2. Bei Rechenzentren, die zur kritischen Infrastruktur (**KRITIS**) gehören, werden solche Maßnahmen regelmäßig geprüft.`,
      en: `The lobby is the **only entrance** for people. Access control starts here for everyone who does not have their own employee badge.

This is how a visit works:
- **Pre-registration**: an employee registers you in advance (name, company, purpose, time period). No host, no access.
- **Identity check**: you show your ID card. It is checked but, following the principle of **data minimization** (GDPR), not simply copied.
- **Non-disclosure agreement** (NDA): you commit to not passing on anything about technology, customers and security measures.
- **Safety briefing**: escape routes, behavior during alarms, no photos.
- **Visitor badge**: wear it visibly; it is valid only for certain areas and only today.
- **Escort requirement**: you only move through the building together with your host.
- **Devices**: laptops and storage media are registered. This way it is noticed if something is missing or has been added when you leave.

At the end you return the badge. Visitor data is deleted after a defined period.

You will find these rules in ISO 27001 (control A.7.2) and in the BSI module INF.2. For data centers that are part of critical infrastructure (**KRITIS**), such measures are audited regularly.`,
    },
    facts: {
      de: [["Eingang", "einziger Zugang für Personen"], ["Voraussetzung", "Voranmeldung durch einen Gastgeber"], ["Prüfung", "Ausweis, NDA, Sicherheitsunterweisung"], ["Besucherausweis", "sichtbar, zeitlich und räumlich begrenzt"], ["Regel", "Begleitpflicht im ganzen Gebäude"]],
      en: [["Entrance", "the only access point for people"], ["Prerequisite", "pre-registration by a host"], ["Checks", "ID, NDA, safety briefing"], ["Visitor badge", "visible, limited in time and area"], ["Rule", "escort required throughout the building"]],
    },
    related: ['sec.mantrap', 'sec.control', 'site.gate'],
  },

  'sec.mantrap': {
    title: { de: "Vereinzelungsanlage: immer nur eine Person", en: "Mantrap: only one person at a time" },
    subtitle: {
      de: "Ausweis, PIN und Fingerabdruck – und Sensoren, die einen zweiten Menschen bemerken.",
      en: "Badge, PIN and fingerprint – and sensors that notice a second person.",
    },
    body: {
      de: `Diese Glasschleuse ist eine **Vereinzelungsanlage** (englisch Mantrap). Sie hat zwei Türen, die nie gleichzeitig offen sind. Du trittst ein, die erste Tür schließt. Erst wenn du dich erfolgreich angemeldet hast, öffnet sich die zweite.

Die Anmeldung nutzt **drei Faktoren**, also eine **Mehr-Faktor-Authentifizierung (MFA)**:
- **Besitz**: dein Ausweis (RFID-Karte)
- **Wissen**: deine PIN
- **Biometrie**: z. B. Fingerabdruck, Handvenen oder Iris

Ein Angreifer müsste also die Karte stehlen, die PIN ausspähen und deinen Finger fälschen.

Die Schleuse verhindert **Tailgating**: Niemand kann direkt hinter dir mit hindurchschlüpfen. 3D-Kameras oder eine Gewichtsmessung im Boden erkennen, ob zwei Personen in der Kabine stehen. Dann bleibt die Tür zu, und die Sicherheitszentrale wird alarmiert. **Anti-Passback** verhindert, dass derselbe Ausweis zweimal hintereinander zum Eintreten benutzt wird. Wer bedroht wird, gibt eine **Bedrohungs-PIN** ein: Die Tür öffnet normal, aber ein stiller Alarm geht los.

Datenschutz: Biometrische Daten sind besonders geschützt (Art. 9 DSGVO). Gespeichert wird nur ein mathematisches Muster (Template), kein Foto deines Fingers. Bei Mitarbeitern redet der Betriebsrat mit. Im Brandfall geben die Türen den Fluchtweg frei.`,
      en: `This glass booth is a **mantrap** (German: Vereinzelungsanlage). It has two doors that are never open at the same time. You step in, the first door closes. Only after you have successfully authenticated does the second one open.

Authentication uses **three factors**, i.e. **multi-factor authentication (MFA)**:
- **Possession**: your badge (RFID card)
- **Knowledge**: your PIN
- **Biometrics**: e.g. fingerprint, palm veins or iris

An attacker would have to steal the card, spy out the PIN and fake your finger.

The mantrap prevents **tailgating**: nobody can slip through right behind you. 3D cameras or a weight measurement in the floor detect whether two people are standing in the booth. Then the door stays closed and the security control room is alerted. **Anti-passback** prevents the same badge from being used twice in a row to enter. Anyone under threat enters a **duress PIN**: the door opens normally, but a silent alarm goes off.

Data protection: biometric data is specially protected (Art. 9 GDPR). Only a mathematical pattern (template) is stored, not a photo of your finger. For employees, the works council has a say. In case of fire, the doors release the escape route.`,
    },
    facts: {
      de: [["Prinzip", "zwei verriegelte Türen, eine Person"], ["Faktoren", "Ausweis + PIN + Biometrie"], ["Sensorik", "3D-Kamera oder Gewicht gegen Tailgating"], ["Extras", "Anti-Passback, Bedrohungs-PIN"], ["Datenschutz", "Art. 9 DSGVO, nur Templates"]],
      en: [["Principle", "two interlocked doors, one person"], ["Factors", "badge + PIN + biometrics"], ["Sensors", "3D camera or weight against tailgating"], ["Extras", "anti-passback, duress PIN"], ["Data protection", "Art. 9 GDPR, templates only"]],
    },
    related: ['sec.lobby', 'sec.control', 'rack.door', 'site.fence'],
  },
});

// -----------------------------------------------------------------------------
// Sicherheitszentrale · Betrieb: NOC, Videowand
// -----------------------------------------------------------------------------
Object.assign(hotspots, {
  'sec.control': {
    title: { de: "Sicherheitszentrale: rund um die Uhr im Blick", en: "Security control desk: watching around the clock" },
    subtitle: {
      de: "Hier laufen Kameras, Alarme und Zutrittsmeldungen des ganzen Geländes zusammen.",
      en: "Cameras, alarms and access events from the entire site come together here.",
    },
    body: {
      de: `An diesem Pult sitzt rund um die Uhr der **Sicherheitsdienst**. In Deutschland braucht dieses Personal eine Qualifikation nach § 34a Gewerbeordnung. Hier laufen alle Meldungen der physischen Sicherheit zusammen:
- **Videoüberwachung** (CCTV): Hunderte Kameras an Zaun, Toren, Fluren und Hallentüren. Eine Videoanalyse markiert auffällige Bewegungen, damit niemand Hunderte Bilder gleichzeitig anstarren muss.
- **Zutrittskontrolle**: Jede Kartenbuchung, jede abgelehnte Karte und jede zu lange offene Tür erscheint hier.
- **Einbruchmeldeanlage** und Zaunsensorik
- Technische Störungen gehen an die Leitwarte (NOC), Brandmeldungen zusätzlich direkt an die Feuerwehr.

Für jeden Alarm gibt es einen festen **Ablaufplan**: per Kamera prüfen, eine Streife hinschicken, eskalieren und im Ernstfall die Polizei rufen. Rundgänge werden elektronisch dokumentiert.

**Datenschutz**: Videoaufnahmen sind personenbezogene Daten. Die Überwachung braucht einen berechtigten Zweck (Art. 6 DSGVO) und Hinweisschilder. Aufnahmen werden in der Regel nach höchstens 72 Stunden automatisch gelöscht – außer bei einem Vorfall.

**Funktionstrennung**: Das Sicherheitspersonal kann Türen öffnen, hat aber keinen Zugriff auf Server und Daten. Die IT-Techniker wiederum können keine Zutrittsrechte vergeben. So kann niemand allein unbemerkt alles.`,
      en: `The **security team** sits at this desk around the clock. In Germany, these staff need a qualification under section 34a of the Trade Regulation Act (GewO). All physical security events come together here:
- **Video surveillance** (CCTV): hundreds of cameras at the fence, gates, corridors and hall doors. Video analytics highlights suspicious movements so nobody has to stare at hundreds of images at once.
- **Access control**: every badge swipe, every rejected badge and every door left open too long shows up here.
- **Intrusion alarm system** and fence sensors
- Technical faults go to the network operations center (NOC); fire alarms also go directly to the fire brigade.

For every alarm there is a fixed **procedure**: check by camera, send a patrol, escalate and, in an emergency, call the police. Patrol rounds are documented electronically.

**Data protection**: video recordings are personal data. Surveillance needs a legitimate purpose (Art. 6 GDPR) and notice signs. Recordings are usually deleted automatically after 72 hours at most – except in case of an incident.

**Separation of duties**: security staff can open doors but have no access to servers and data. IT technicians, in turn, cannot grant access rights. This way, nobody can do everything alone and unnoticed.`,
    },
    facts: {
      de: [["Besetzung", "24/7, Qualifikation nach § 34a GewO"], ["Systeme", "CCTV, Zutrittskontrolle, Einbruchmeldeanlage"], ["Videospeicherung", "meist ≤ 72 h, außer bei Vorfällen"], ["Ablauf", "prüfen – entsenden – eskalieren"], ["Prinzip", "Funktionstrennung"]],
      en: [["Staffing", "24/7, qualified under section 34a GewO"], ["Systems", "CCTV, access control, intrusion alarm"], ["Video retention", "usually ≤ 72 h, except for incidents"], ["Procedure", "check – dispatch – escalate"], ["Principle", "separation of duties"]],
    },
    related: ['sec.mantrap', 'sec.lobby', 'site.fence', 'ops.noc', 'fire.panel'],
  },

  'ops.noc': {
    title: { de: "Leitwarte (NOC): das Nervenzentrum", en: "Network Operations Center: the nerve center" },
    subtitle: {
      de: "Hier wird rund um die Uhr überwacht, entstört und jede Änderung geplant.",
      en: "Monitoring, troubleshooting and planning every change – around the clock.",
    },
    body: {
      de: `Das **NOC** (Network Operations Center) ist die Leitwarte des Rechenzentrums. Hier arbeitet ein Team im Schichtbetrieb, 24 Stunden an 365 Tagen. Es überwacht Netz, Server, Strom und Kühlung.

**Monitoring**: Millionen Messwerte laufen hier ein, z. B. per SNMP, Streaming-Telemetrie oder Redfish. Das System vergleicht sie mit Schwellwerten und löst Alarme aus. Viele einfache Störungen behebt die Automatisierung selbst, z. B. indem sie einen hängenden Server neu startet.

**Incident Management** (nach ITIL): Bei einer Störung zählt jede Minute.
- Erkennen und nach Schwere einstufen (Severity 1 = großer Kundenausfall bis Severity 4 = kleiner Fehler)
- Eskalieren: Spezialisten in **Rufbereitschaft** (On-Call) werden per App alarmiert
- Beheben, Kunden informieren, dokumentieren
- Danach ein **Postmortem**: Was war die Ursache? Wie verhindern wir sie künftig? Gesucht wird die Ursache, nicht ein Schuldiger.

**Change Management**: Jede Änderung, z. B. ein Firmware-Update, wird geplant, geprüft und freigegeben. Sie läuft in einem Wartungsfenster, mit Rückfallplan und im **Vier-Augen-Prinzip**. Denn viele Ausfälle entstehen durch Änderungen.

Der Maßstab sind die Zusagen an die Kunden (**SLA**, Service Level Agreement). 99,99 % Verfügbarkeit erlauben nur rund 53 Minuten Ausfall pro Jahr.`,
      en: `The **NOC** (network operations center) is the control room of the data center. A team works here in shifts, 24 hours a day, 365 days a year. It monitors the network, servers, power and cooling.

**Monitoring**: millions of measurements arrive here, e.g. via SNMP, streaming telemetry or Redfish. The system compares them with thresholds and triggers alarms. Automation fixes many simple faults by itself, e.g. by restarting a hung server.

**Incident management** (following ITIL): during an outage, every minute counts.
- Detect and classify by severity (severity 1 = major customer outage to severity 4 = minor fault)
- Escalate: specialists **on call** are alerted via an app
- Fix, inform customers, document
- Afterwards a **postmortem**: what was the cause? How do we prevent it in future? The goal is to find the cause, not someone to blame.

**Change management**: every change, e.g. a firmware update, is planned, reviewed and approved. It runs in a maintenance window, with a rollback plan and under the **four-eyes principle**. After all, many outages are caused by changes.

The benchmark is the commitment to customers (**SLA**, service level agreement). 99.99 % availability allows only about 53 minutes of downtime per year.`,
    },
    facts: {
      de: [["Betrieb", "24/7/365 im Schichtdienst"], ["Prozesse", "Incident, Problem, Change (ITIL)"], ["Eskalation", "Severity 1–4, Rufbereitschaft"], ["Beispiel-SLA", "99,99 % ≈ 53 min Ausfall pro Jahr"], ["Norm", "ISO 27001 A.5.24–A.5.28, A.8.32"]],
      en: [["Operation", "24/7/365 in shifts"], ["Processes", "incident, problem, change (ITIL)"], ["Escalation", "severity 1–4, on-call"], ["Example SLA", "99.99 % ≈ 53 min downtime per year"], ["Standard", "ISO 27001 A.5.24–A.5.28, A.8.32"]],
    },
    related: ['ops.videowall', 'ops.dcim', 'sec.control', 'core.oob'],
  },

  'ops.videowall': {
    title: { de: "Videowand: das Rechenzentrum live", en: "Video wall: the data center live" },
    subtitle: {
      de: "PUE, Leistung, Temperaturen und Datenverkehr – alles auf einen Blick.",
      en: "PUE, power, temperatures and traffic – everything at a glance.",
    },
    body: {
      de: `Die **Videowand** zeigt den Zustand des ganzen Gebäudes in Echtzeit. Die Werte sind live: Startest du eine Simulation, etwa einen Stromausfall, siehst du hier sofort die Reaktion.

Die wichtigsten Anzeigen mit typischen Werten:
- **Leistung**: Halle 1 braucht rund 4,6 MW, Halle 2 rund 8,4 MW. Mit Kühlung, Beleuchtung und Verlusten zieht das Gebäude etwa 15,2 MW.
- **PUE** (Power Usage Effectiveness): Gesamtleistung geteilt durch IT-Leistung, also 15,2 MW ÷ 13,0 MW ≈ 1,17. Nur 17 % zusätzliche Energie gehen in Kühlung und Verluste. Der Idealwert wäre 1,0. Neue Rechenzentren, die ab Juli 2026 in Betrieb gehen, müssen laut Energieeffizienzgesetz (EnEfG) einen PUE von höchstens 1,2 erreichen.
- **Temperaturen**: Kaltgang etwa 24 °C, Warmgang etwa 39 °C, Kühlwasser der KI-Halle 32 °C hin und 45 °C zurück.
- **Datenverkehr**: mehrere Terabit pro Sekunde ins und aus dem Internet, rund 1,8 Millionen Anfragen pro Sekunde.
- **Abwärme**: rund 2 MW fließen ins Fernwärmenetz.
- **Alarme**: Grün ist normal, Gelb eine Warnung, Rot ein Alarm.

Eine gute Videowand zeigt nicht alles, sondern das Wichtige. Trends und Schwellwerte helfen, Probleme zu erkennen, bevor Kunden sie bemerken.`,
      en: `The **video wall** shows the state of the entire building in real time. The values are live: if you start a simulation, such as a power failure, you see the reaction here immediately.

The most important displays with typical values:
- **Power**: Hall 1 needs about 4.6 MW, Hall 2 about 8.4 MW. Including cooling, lighting and losses, the building draws about 15.2 MW.
- **PUE** (power usage effectiveness): total power divided by IT power, i.e. 15.2 MW ÷ 13.0 MW ≈ 1.17. Only 17 % extra energy goes into cooling and losses. The ideal value would be 1.0. New data centers in Germany that start operating from July 2026 must reach a PUE of 1.2 or lower under the Energy Efficiency Act (EnEfG).
- **Temperatures**: cold aisle about 24 °C, hot aisle about 39 °C, AI hall coolant 32 °C supply and 45 °C return.
- **Traffic**: several terabits per second to and from the internet, about 1.8 million requests per second.
- **Waste heat**: about 2 MW flow into the district heating network.
- **Alarms**: green is normal, yellow a warning, red an alarm.

A good video wall does not show everything, only what matters. Trends and thresholds help to spot problems before customers notice them.`,
    },
    facts: {
      de: [["IT-Leistung", "≈ 4,6 MW (H1) + 8,4 MW (H2)"], ["Gesamtleistung", "≈ 15,2 MW"], ["PUE", "≈ 1,17 (EnEfG-Grenze für Neubauten: 1,2)"], ["Temperaturen", "Kaltgang ≈ 24 °C, Warmgang ≈ 39 °C"], ["Anfragen", "≈ 1,8 Mio. pro Sekunde"]],
      en: [["IT load", "≈ 4.6 MW (H1) + 8.4 MW (H2)"], ["Total load", "≈ 15.2 MW"], ["PUE", "≈ 1.17 (EnEfG limit for new builds: 1.2)"], ["Temperatures", "cold aisle ≈ 24 °C, hot aisle ≈ 39 °C"], ["Requests", "≈ 1.8 million per second"]],
    },
    diagram: 'pue',
    related: ['ops.noc', 'ops.dcim', 'cool.heatReuse', 'el.overview'],
  },
});

// -----------------------------------------------------------------------------
// Betrieb: DCIM, Anlieferung, Integration & Burn-in
// -----------------------------------------------------------------------------
Object.assign(hotspots, {
  'ops.dcim': {
    title: { de: "DCIM: der digitale Zwilling der Infrastruktur", en: "DCIM: the digital twin of the infrastructure" },
    subtitle: {
      de: "Eine Software kennt jedes Gerät, jeden Sensor und jedes freie Kilowatt.",
      en: "One software system knows every device, every sensor and every free kilowatt.",
    },
    body: {
      de: `An diesem Arbeitsplatz läuft das **DCIM** (Data Center Infrastructure Management). Es ist die zentrale Datenbank und Überwachung für die gesamte Infrastruktur – eine Art **digitaler Zwilling** des Rechenzentrums.

Was das DCIM zusammenführt:
- **Telemetrie**: Tausende Sensoren für Temperatur, Feuchte, Luftdruck und Leckagen, dazu Strommessungen an jeder Rack-PDU und Stromschiene. Die Gebäudeleittechnik (**GLT**, englisch BMS) liefert Daten von Kältemaschinen, Pumpen und Lüftern, meist über die Protokolle BACnet oder Modbus.
- **Assets**: jedes Gerät mit Standort (z. B. H1-R07-12-U22), Seriennummer, Firmware-Stand und Garantie.
- **Alarme**: Grenzwerte, Trends und Abhängigkeiten. Fällt eine Stromschiene aus, zeigt das DCIM sofort, welche Racks betroffen sind.

Besonders wichtig ist das **Kapazitätsmanagement**. Bevor ein neues Rack aufgestellt wird, prüft das DCIM: Gibt es genug Platz, Strom auf Pfad A und B, Kühlleistung, Netzwerk-Ports und Bodentraglast? Mit „Was-wäre-wenn“-Analysen plant das Team den Ausbau.

Außerdem liefert das DCIM die Zahlen für Berichte. Nach dem Energieeffizienzgesetz (EnEfG) melden Rechenzentren jedes Jahr Energieverbrauch, PUE und Abwärmenutzung an ein staatliches Register. Ohne saubere Messdaten ginge das nicht.`,
      en: `This workstation runs the **DCIM** (data center infrastructure management). It is the central database and monitoring system for the entire infrastructure – a kind of **digital twin** of the data center.

What the DCIM brings together:
- **Telemetry**: thousands of sensors for temperature, humidity, air pressure and leaks, plus power measurements on every rack PDU and busway. The building management system (**BMS**, German GLT) supplies data from chillers, pumps and fans, usually via the protocols BACnet or Modbus.
- **Assets**: every device with its location (e.g. H1-R07-12-U22), serial number, firmware version and warranty.
- **Alarms**: thresholds, trends and dependencies. If a busway fails, the DCIM immediately shows which racks are affected.

**Capacity management** is especially important. Before a new rack is installed, the DCIM checks: is there enough space, power on path A and B, cooling capacity, network ports and floor load capacity? With "what-if" analyses the team plans the build-out.

The DCIM also delivers the numbers for reports. Under the German Energy Efficiency Act (EnEfG), data centers report their energy consumption, PUE and waste heat reuse to a government register every year. Without clean measurement data this would be impossible.`,
    },
    facts: {
      de: [["Aufgabe", "Infrastruktur überwachen und planen"], ["Datenquellen", "Sensoren, PDUs, GLT/BMS (BACnet, Modbus), BMC"], ["Assets", "Standort, Seriennummer, Firmware, Garantie"], ["Kapazität", "Platz, Strom A/B, Kühlung, Ports, Gewicht"], ["Berichte", "EnEfG-Register: Energie, PUE, Abwärme"]],
      en: [["Purpose", "monitor and plan the infrastructure"], ["Data sources", "sensors, PDUs, BMS (BACnet, Modbus), BMC"], ["Assets", "location, serial number, firmware, warranty"], ["Capacity", "space, power A/B, cooling, ports, weight"], ["Reports", "EnEfG register: energy, PUE, waste heat"]],
    },
    diagram: 'rackElevation',
    related: ['ops.videowall', 'ops.noc', 'h1.labels', 'h1.sensors', 'h1.reserve'],
  },

  'ops.dock': {
    title: { de: "Anlieferung: Wareneingang mit Kontrolle", en: "Loading dock: receiving with inspection" },
    subtitle: {
      de: "Jede Lieferung wird geprüft, gezählt und ausgepackt, bevor sie weiter ins Gebäude darf.",
      en: "Every delivery is checked, counted and unpacked before it may go further into the building.",
    },
    body: {
      de: `Hier kommt alles an, was ins Rechenzentrum soll: Racks, Ersatzteile, Kabel und Werkzeug. Die Anlieferung ist vom IT-Bereich getrennt und komplett kameraüberwacht.

So läuft der **Wareneingang**:
- **Abgleich**: Passt die Lieferung zur Bestellung und zur Lieferavis (welche Teile, welche Seriennummern)?
- **Plombe prüfen**: Ist das Siegel am Lkw unbeschädigt, und stimmt die Nummer?
- **Sichtprüfung**: Haben Kipp- oder Stoßindikatoren ausgelöst? Ist die Verpackung beschädigt? Dann wird mit Fotos dokumentiert und der Spediteur informiert.
- **Auspacken**: Karton, Holz und Folie bleiben hier. In die Datenhallen dürfen sie nicht, denn sie erhöhen die Brandlast und bringen Staub mit.
- **Akklimatisieren**: Kalte Geräte aus einem Lkw im Winter brauchen einige Stunden, bis sie Raumtemperatur haben. Sonst bildet sich Kondenswasser, und es droht ein Kurzschluss.
- **Erfassen**: Jede Seriennummer wird gescannt und im DCIM verbucht.

**Rack and Roll**: Vorintegrierte Racks rollen auf eigenen Rollen über die Rampe. Bei 1 bis 1,4 t Gewicht hilft ein elektrischer Rack-Schlepper. Alle Türen auf dem Weg in die Hallen sind mindestens 3 m hoch, und der Boden trägt die schweren Lasten.

Danach geht es weiter in die Integration nebenan.`,
      en: `Everything that is meant for the data center arrives here: racks, spare parts, cables and tools. The loading dock is separated from the IT area and fully covered by cameras.

This is how **receiving** works:
- **Matching**: does the delivery match the order and the advance shipping notice (which parts, which serial numbers)?
- **Check the seal**: is the seal on the truck intact, and does the number match?
- **Visual inspection**: have tilt or shock indicators been triggered? Is the packaging damaged? If so, it is documented with photos and the carrier is informed.
- **Unpacking**: cardboard, wood and plastic film stay here. They must not enter the data halls because they increase the fire load and bring in dust.
- **Acclimatization**: cold equipment from a truck in winter needs several hours to reach room temperature. Otherwise condensation forms and a short circuit is possible.
- **Recording**: every serial number is scanned and booked into the DCIM.

**Rack and roll**: pre-integrated racks roll over the ramp on their own casters. With 1 to 1.4 t of weight, an electric rack mover helps. All doors on the way into the halls are at least 3 m high, and the floor carries the heavy loads.

Then it continues into the integration room next door.`,
    },
    facts: {
      de: [["Kontrolle", "Bestellung, Lieferavis, Plombe, Seriennummern"], ["Prüfung", "Kipp-/Stoßindikatoren, Verpackung"], ["Regel", "keine Verpackung in die Datenhallen"], ["Akklimatisierung", "einige Stunden gegen Kondenswasser"], ["Transport", "Rack and Roll, Türen ≥ 3 m hoch"]],
      en: [["Checks", "order, shipping notice, seal, serial numbers"], ["Inspection", "tilt/shock indicators, packaging"], ["Rule", "no packaging in the data halls"], ["Acclimatization", "several hours against condensation"], ["Transport", "rack and roll, doors ≥ 3 m high"]],
    },
    related: ['site.truck', 'ops.staging', 'ops.spares', 'ops.dcim'],
  },

  'ops.staging': {
    title: { de: "Integration & Burn-in: erst testen, dann einbauen", en: "Integration & burn-in: test first, then install" },
    subtitle: {
      de: "Neue Racks laufen hier unter Volllast, bis schwache Bauteile aufgefallen sind.",
      en: "New racks run at full load here until weak components have revealed themselves.",
    },
    body: {
      de: `Bevor ein neues Rack in die Datenhalle darf, muss es hier seine Prüfung bestehen. Der Raum hat eigene Strom- und Kühlanschlüsse, damit Racks unter echter Last laufen können.

Der Ablauf:
- **Sichtprüfung**: Sitzen alle Kabel richtig? Stimmt die Bestückung mit dem Plan überein?
- **Erster Start und Inventur**: Jedes Bauteil meldet Seriennummer und Firmware über den BMC. Das DCIM gleicht alles mit der Bestellung ab.
- **Firmware**: BIOS, BMC, Netzwerkkarte und SSDs bekommen den freigegebenen Stand (Golden Image).
- **Burn-in**: 24 bis 72 Stunden Volllast für CPU, RAM, SSDs und Netzwerk, oft bei erhöhter Temperatur.
- **Abnahme**: Erst wenn alles fehlerfrei läuft, rollt das Rack in die Halle. Dort wird es angeschlossen und holt sich automatisch seine Konfiguration (**Zero-Touch Provisioning**).

Warum Burn-in? Elektronik fällt nicht gleichmäßig aus. Die **Badewannenkurve** zeigt: Am Anfang gibt es viele **Frühausfälle** durch Fertigungsfehler, dann lange nur wenige Zufallsausfälle, am Ende Verschleiß. Der Burn-in verlegt die Frühausfälle hierher, wo sie keinen Kunden stören. Ein defektes Teil wird sofort getauscht.

Außerdem wird geprüft, ob die Sicherheitschips (TPM, Root of Trust) eine unveränderte Firmware bestätigen.`,
      en: `Before a new rack may enter the data hall, it has to pass its test here. The room has its own power and cooling connections so racks can run under real load.

The procedure:
- **Visual inspection**: are all cables seated correctly? Does the equipment match the plan?
- **First power-on and inventory**: every component reports its serial number and firmware via the BMC. The DCIM compares everything with the order.
- **Firmware**: BIOS, BMC, network card and SSDs receive the approved version (golden image).
- **Burn-in**: 24 to 72 hours of full load for CPU, RAM, SSDs and network, often at elevated temperature.
- **Acceptance**: only when everything runs without errors does the rack roll into the hall. There it is connected and fetches its configuration automatically (**zero-touch provisioning**).

Why burn-in? Electronics do not fail evenly. The **bathtub curve** shows: at the beginning there are many **early failures** caused by manufacturing defects, then for a long time only a few random failures, and at the end wear-out. Burn-in moves the early failures here, where they do not disturb any customer. A defective part is replaced immediately.

It is also checked whether the security chips (TPM, root of trust) confirm unmodified firmware.`,
    },
    facts: {
      de: [["Burn-in", "≈ 24–72 h unter Volllast"], ["Ziel", "Frühausfälle finden (Badewannenkurve)"], ["Schritte", "Sichtprüfung, Inventur, Firmware, Burn-in, Abnahme"], ["Danach", "Rack and Roll, Zero-Touch Provisioning"], ["Sicherheit", "Firmware-Prüfung per TPM/Root of Trust"]],
      en: [["Burn-in", "≈ 24–72 h at full load"], ["Goal", "find early failures (bathtub curve)"], ["Steps", "inspection, inventory, firmware, burn-in, acceptance"], ["Afterwards", "rack and roll, zero-touch provisioning"], ["Security", "firmware check via TPM/root of trust"]],
    },
    related: ['ops.dock', 'ops.workbench', 'srv.board', 'srv.bmc', 'h1.reserve'],
  },
});

// -----------------------------------------------------------------------------
// Betrieb: Werkbank, Ersatzteile, Datenträgervernichtung
// -----------------------------------------------------------------------------
Object.assign(hotspots, {
  'ops.workbench': {
    title: { de: "ESD-Werkbank: Reparatur und RMA", en: "ESD workbench: repair and RMA" },
    subtitle: {
      de: "Hier werden Bauteile getauscht – geerdet, dokumentiert und ohne dass Daten das Haus verlassen.",
      en: "Components are swapped here – grounded, documented and without data leaving the building.",
    },
    body: {
      de: `Diese Werkbank ist ein **ESD-Schutzbereich** (EPA, Electrostatic Protected Area). Elektrostatische Entladung kann Chips zerstören oder unbemerkt vorschädigen. Deshalb gilt hier:
- Die Arbeitsfläche ist ableitfähig und über einen Widerstand von 1 MΩ geerdet. Ladungen fließen langsam ab, ohne Funken.
- Du trägst ein **Erdungsarmband**, das ebenfalls über 1 MΩ geerdet ist. Der Widerstand schützt dich, falls du doch einmal an Spannung kommst.
- Bauteile werden nur in ESD-Abschirmbeuteln transportiert.

Die Regeln dazu stehen in der Norm DIN EN 61340-5-1.

Hier werden defekte Server untersucht und Teile getauscht: RAM-Riegel, Lüfter, Netzwerkkarten oder Mainboards. Jeder Tausch wird mit Seriennummer im Ticket und im DCIM dokumentiert.

Defekte Teile gehen per **RMA** (Return Merchandise Authorization) an den Hersteller zurück. Das ist ein Rücksendeverfahren mit Vorgangsnummer: Der Hersteller ersetzt das Teil im Rahmen der Garantie und untersucht die Fehlerursache.

Aber: **Datenträger gehen nie per RMA zurück.** SSDs und Festplatten enthalten Kundendaten. Sie bleiben im Haus und werden vernichtet, der Hersteller bekommt nur einen Nachweis. Diese Regel heißt **Keep Your Drive** und ist Teil des Datenschutzkonzepts nach DSGVO.`,
      en: `This workbench is an **ESD protected area** (EPA). Electrostatic discharge can destroy chips or damage them without anyone noticing. That is why the rules here are:
- The work surface is dissipative and grounded through a 1 MΩ resistor. Charges drain away slowly, without sparks.
- You wear a **wrist strap** that is also grounded through 1 MΩ. The resistor protects you in case you ever touch a live voltage.
- Components are only transported in ESD shielding bags.

The rules for this are laid down in the standard EN 61340-5-1.

Defective servers are examined here and parts are swapped: memory modules, fans, network cards or mainboards. Every swap is documented with its serial number in the ticket and in the DCIM.

Defective parts are returned to the manufacturer via **RMA** (return merchandise authorization). This is a return procedure with a case number: the manufacturer replaces the part under warranty and analyzes the cause of the failure.

But: **storage media never go back via RMA.** SSDs and hard drives contain customer data. They stay in the building and are destroyed; the manufacturer only receives a certificate. This rule is called **keep your drive** and is part of the data protection concept under the GDPR.`,
    },
    facts: {
      de: [["Bereich", "EPA nach DIN EN 61340-5-1"], ["Erdung", "Armband und Matte über 1 MΩ"], ["Arbeiten", "RAM, Lüfter, NICs, Mainboards tauschen"], ["RMA", "Rücksendung mit Vorgangsnummer an den Hersteller"], ["Ausnahme", "Datenträger nie per RMA (Keep Your Drive)"]],
      en: [["Area", "EPA according to EN 61340-5-1"], ["Grounding", "wrist strap and mat via 1 MΩ"], ["Work", "swap RAM, fans, NICs, mainboards"], ["RMA", "return with a case number to the manufacturer"], ["Exception", "storage media never via RMA (keep your drive)"]],
    },
    related: ['ops.spares', 'ops.destruction', 'h1.safety', 'ops.staging'],
  },

  'ops.spares': {
    title: { de: "Ersatzteillager: Ausfälle mit Statistik planen", en: "Spare parts store: planning failures with statistics" },
    subtitle: {
      de: "Bei Zehntausenden Bauteilen fällt täglich etwas aus – das Lager muss vorbereitet sein.",
      en: "With tens of thousands of components, something fails every day – the store must be ready.",
    },
    body: {
      de: `In diesen Regalen liegen die Teile, die am häufigsten ausfallen: Festplatten und SSDs, RAM-Riegel, Netzteile, Lüfter, optische Transceiver, Kabel und sogar ganze Ersatzserver.

Wie viele Teile braucht man? Das berechnet man mit der **Ausfallrate** (AFR, Annualized Failure Rate), also dem Anteil der Geräte, der pro Jahr ausfällt. Ein Beispiel: Bei Festplatten liegt die AFR bei etwa 1 bis 1,5 %. Hat ein Standort 40.000 Festplatten, fallen bei 1,5 % rund 600 pro Jahr aus – fast zwei pro Tag. Dazu kommt die **Lieferzeit**: Dauert Nachschub zwei Wochen, müssen mindestens Teile für zwei Wochen plus eine Sicherheitsreserve auf Lager sein.

So ist das Lager organisiert:
- Jedes Teil hat einen Barcode und ist im System erfasst. Fällt der Bestand unter einen **Mindestbestand**, wird automatisch nachbestellt.
- Elektronik liegt in ESD-Verpackung, trocken und temperiert.
- Ausgabe nur mit Ticket. So lässt sich jedes Teil bis zum Rack zurückverfolgen.
- Vor dem Einbau bekommen Ersatzteile den freigegebenen Firmware-Stand.

Defekte Datenträger kommen in einen **verschlossenen Sicherheitsbehälter**. Von dort gehen sie direkt zur Vernichtung nebenan.`,
      en: `These shelves hold the parts that fail most often: hard drives and SSDs, memory modules, power supplies, fans, optical transceivers, cables and even complete spare servers.

How many parts are needed? This is calculated with the **failure rate** (AFR, annualized failure rate), i.e. the share of devices that fail per year. An example: for hard drives the AFR is about 1 to 1.5 %. If a site has 40,000 hard drives, about 600 fail per year at 1.5 % – almost two per day. Then there is the **lead time**: if resupply takes two weeks, at least two weeks' worth of parts plus a safety reserve must be in stock.

This is how the store is organized:
- Every part has a barcode and is recorded in the system. If stock falls below a **minimum level**, it is reordered automatically.
- Electronics are stored in ESD packaging, dry and temperature-controlled.
- Parts are only issued with a ticket. This way every part can be traced all the way to the rack.
- Before installation, spare parts receive the approved firmware version.

Defective storage media go into a **locked security container**. From there they go straight to destruction next door.`,
    },
    facts: {
      de: [["Typische Teile", "HDDs, SSDs, RAM, Netzteile, Lüfter, Optiken"], ["Planung", "Ausfallrate (AFR), Bestand, Lieferzeit"], ["Beispiel", "40.000 HDDs × 1,5 % ≈ 600 Ausfälle/Jahr"], ["Organisation", "Barcode, Mindestbestand, Ausgabe nur mit Ticket"], ["Defekte Datenträger", "verschlossener Behälter → Vernichtung"]],
      en: [["Typical parts", "HDDs, SSDs, RAM, PSUs, fans, optics"], ["Planning", "failure rate (AFR), stock, lead time"], ["Example", "40,000 HDDs × 1.5 % ≈ 600 failures/year"], ["Organization", "barcode, minimum stock, issue only with ticket"], ["Defective media", "locked container → destruction"]],
    },
    related: ['ops.workbench', 'ops.destruction', 'h1.storageRow', 'ops.dock'],
  },

  'ops.destruction': {
    title: { de: "Datenträgervernichtung: Daten verlassen nie das Haus", en: "Media destruction: data never leaves the building" },
    subtitle: {
      de: "Festplatten und SSDs werden hier entmagnetisiert und geschreddert – mit lückenlosem Nachweis.",
      en: "Hard drives and SSDs are degaussed and shredded here – with a complete audit trail.",
    },
    body: {
      de: `Eine Regel ist hier unverhandelbar: **Kein Datenträger verlässt das Gebäude intakt.** Auf jeder Festplatte könnten Kundendaten liegen.

Die **Nachweiskette** (Chain of Custody) beginnt am Rack: Der Techniker scannt die Seriennummer des ausgebauten Laufwerks, legt es in einen verschlossenen Behälter und dokumentiert das im Ticket. Hier wird erneut gescannt. So ist für jede Platte belegt, wo sie wann war.

Dann folgt die Vernichtung:
- Der **Degausser** erzeugt ein extrem starkes Magnetfeld. Es zerstört die Magnetisierung auf den Scheiben einer Festplatte. Bei SSDs wirkt er nicht, denn Flash-Speicher speichert elektrische Ladungen, keine Magnetisierung.
- Der **Schredder** zerkleinert Festplatten und SSDs in kleine Partikel. SSD-Partikel müssen besonders klein sein, denn schon ein winziger Flash-Chip enthält viele Daten.

Die Norm **DIN 66399** legt fest, wie klein die Teile sein müssen. Sie unterscheidet drei Schutzklassen und sieben Sicherheitsstufen, mit Buchstaben für die Art des Datenträgers: z. B. H für Festplatten und E für elektronische Datenträger wie SSDs. Für sehr hohen Schutzbedarf (Schutzklasse 3) empfiehlt sie mindestens Stufe 4.

Gearbeitet wird im Vier-Augen-Prinzip und unter Kamera. Am Ende steht ein **Vernichtungsprotokoll**. So erfüllt der Betreiber die DSGVO (Art. 32), die ISO 27001 (A.7.14) und den BSI-Baustein CON.6 „Löschen und Vernichten“.`,
      en: `One rule here is non-negotiable: **no storage medium leaves the building intact.** Any hard drive could hold customer data.

The **chain of custody** starts at the rack: the technician scans the serial number of the removed drive, puts it into a locked container and documents this in the ticket. Here it is scanned again. So every drive's whereabouts are documented.

Then destruction follows:
- The **degausser** creates an extremely strong magnetic field. It destroys the magnetization on the platters of a hard drive. It does not work on SSDs, because flash memory stores electrical charges, not magnetization.
- The **shredder** grinds hard drives and SSDs into small particles. SSD particles must be especially small, because even a tiny flash chip holds a lot of data.

The standard **DIN 66399** defines how small the pieces must be. It distinguishes three protection classes and seven security levels, with letters for the type of medium: e.g. H for hard drives and E for electronic media such as SSDs. For very high protection needs (protection class 3) it recommends at least level 4.

Work is done under the four-eyes principle and on camera. At the end there is a **certificate of destruction**. This way the operator meets the GDPR (Art. 32), ISO 27001 (A.7.14) and the BSI module CON.6 "deleting and destroying".`,
    },
    facts: {
      de: [["Grundsatz", "kein Datenträger verlässt das Gebäude intakt"], ["Nachweis", "Seriennummer, verschlossener Behälter, Protokoll"], ["Degausser", "nur für magnetische Medien (HDD, Band)"], ["Norm", "DIN 66399: Schutzklassen 1–3, Stufen 1–7 (H, E …)"], ["Vorgaben", "DSGVO Art. 32, ISO 27001 A.7.14, BSI CON.6"]],
      en: [["Principle", "no medium leaves the building intact"], ["Audit trail", "serial number, locked container, certificate"], ["Degausser", "only for magnetic media (HDD, tape)"], ["Standard", "DIN 66399: protection classes 1–3, levels 1–7 (H, E …)"], ["Requirements", "GDPR Art. 32, ISO 27001 A.7.14, BSI CON.6"]],
    },
    related: ['ops.spares', 'ops.workbench', 'srv.ssd', 'h1.storageRow'],
  },
});

// -----------------------------------------------------------------------------
// Tour-Stationen (C2): welcome, security, lobby, hallIntro, rack, server
// -----------------------------------------------------------------------------
Object.assign(tour, {
  welcome: {
    title: { de: "Willkommen auf dem Campus", en: "Welcome to the campus" },
    text: {
      de: `Willkommen! Du stehst auf dem Parkplatz vor Gebäude A, einem Hyperscale-Rechenzentrum. Von außen sieht es aus wie eine schlichte Halle: 128 m lang, 72 m breit, kaum Fenster. Drinnen arbeiten rund 10.000 Server und Tausende GPUs für künstliche Intelligenz. Zusammen brauchen sie rund 13 MW Strom.

Gebäude A ist nicht allein. Auf dem Campus stehen mehrere baugleiche Gebäude. Zusammen bilden sie eine **Availability Zone**. Mehrere solcher Zonen, einige Kilometer voneinander entfernt, ergeben eine **Cloud-Region**.

Auf dieser Tour folgst du dem Weg der Daten und der Energie: von der Glasfaser im Boden über Racks und Server bis zur Abwärme, die als Fernwärme Wohnungen heizt. Achte unterwegs auf die Info-Punkte. Hinter jedem steckt eine Erklärung.`,
      en: `Welcome! You are standing in the parking lot in front of Building A, a hyperscale data center. From the outside it looks like a plain hall: 128 m long, 72 m wide, hardly any windows. Inside, about 10,000 servers and thousands of GPUs for artificial intelligence are at work. Together they need about 13 MW of electricity.

Building A is not alone. Several identical buildings stand on the campus. Together they form one **availability zone**. Several such zones, a few kilometers apart, make up a **cloud region**.

On this tour you follow the path of data and energy: from the fiber in the ground through racks and servers to the waste heat that warms homes as district heating. Watch out for the info points along the way. Each one hides an explanation.`,
    },
    task: {
      de: "Schau dich um und finde drei Dinge, die zeigen, dass dieses Gebäude kein normales Bürogebäude ist (z. B. Zaun, Kühlanlagen, fehlende Fenster). Notiere sie.",
      en: "Look around and find three things that show this building is not an ordinary office building (e.g. fence, cooling equipment, missing windows). Write them down.",
    },
  },

  security: {
    title: { de: "Sicherheit beginnt am Zaun", en: "Security starts at the fence" },
    text: {
      de: `Du stehst am Zufahrtstor. Hier beginnt das **Schalenmodell** der Sicherheit: Zaun, Tor, Gebäudehülle, Schleuse, Halle, Rack und schließlich der Server selbst mit Verschlüsselung. Jede Schale soll Angreifer erkennen und aufhalten.

Der Zaun ist rund 930 m lang, schwer zu überklettern und mit Sensoren ausgestattet. Kameras mit Wärmebild beobachten jeden Meter. Fahrzeuge kommen nur angemeldet durch das Tor. Das Wachpersonal prüft Kennzeichen, Ausweis und die Plombe am Laderaum. Crashgetestete Poller stoppen jedes Fahrzeug, das durchbrechen will.

Physische Sicherheit ist genauso wichtig wie eine Firewall. Wer direkt an die Hardware kommt, kann viele digitale Schutzmaßnahmen umgehen. Deshalb fordern die ISO 27001 und der BSI IT-Grundschutz beides.`,
      en: `You are standing at the vehicle gate. This is where the **layered model** of security begins: fence, gate, building shell, mantrap, hall, rack and finally the server itself with encryption. Every layer is meant to detect and delay intruders.

The fence is about 930 m long, hard to climb and fitted with sensors. Thermal cameras watch every meter. Vehicles only pass through the gate if they are registered. The guards check the license plate, the driver's ID and the seal on the cargo door. Crash-tested bollards stop any vehicle that tries to break through.

Physical security is just as important as a firewall. Anyone who gets direct access to the hardware can bypass many digital protections. That is why ISO 27001 and BSI IT-Grundschutz require both.`,
    },
    task: {
      de: "Suche die Kameras an Zaun und Tor. Überlege: Was würde ein Angreifer zuerst ausspähen – und wie verhindert der Betreiber das?",
      en: "Find the cameras at the fence and the gate. Think about it: what would an attacker scout first – and how does the operator prevent that?",
    },
  },

  lobby: {
    title: { de: "Empfang und Personenschleuse", en: "Reception and mantrap" },
    text: {
      de: `Du bist in der Lobby, dem einzigen Eingang für Menschen. Besucher melden sich am Empfang an: Ausweis zeigen, Geheimhaltungsvereinbarung unterschreiben, Sicherheitsunterweisung, Besucherausweis. Ohne Begleitung geht hier niemand weiter.

Vor dir liegt die **Vereinzelungsanlage**. Sie lässt immer nur eine Person durch. Zum Öffnen brauchst du drei Faktoren: deinen Ausweis (Besitz), deine PIN (Wissen) und deinen Fingerabdruck (Biometrie). Sensoren erkennen, ob jemand versucht, mit dir hindurchzuschlüpfen.

Kennst du das? Es ist dasselbe Prinzip wie die Mehr-Faktor-Anmeldung beim Online-Banking – nur für eine Tür.

Am Sicherheitspult sitzt rund um die Uhr der Sicherheitsdienst. Er sieht alle Kameras, Alarme und Zutrittsmeldungen des Geländes.`,
      en: `You are in the lobby, the only entrance for people. Visitors register at reception: show ID, sign a non-disclosure agreement, receive a safety briefing, get a visitor badge. Nobody goes further here without an escort.

In front of you is the **mantrap**. It only lets one person through at a time. To open it you need three factors: your badge (possession), your PIN (knowledge) and your fingerprint (biometrics). Sensors detect whether someone tries to slip through with you.

Sounds familiar? It is the same principle as multi-factor login for online banking – just for a door.

The security team sits at the security desk around the clock. They see all cameras, alarms and access events of the entire site.`,
    },
    task: {
      de: "Finde die drei Faktoren, die die Schleuse prüft, und ordne jeden einer Kategorie zu: Wissen, Besitz oder Biometrie.",
      en: "Find the three factors the mantrap checks and assign each one to a category: knowledge, possession or biometrics.",
    },
  },

  hallIntro: {
    title: { de: "Datenhalle 1: die Cloud", en: "Data Hall 1: the cloud" },
    text: {
      de: `Du betrittst Datenhalle 1. Hör genau hin: Das Rauschen kommt von Tausenden Server-Lüftern und von den großen Lüfterwänden an beiden Enden der Halle.

Die Halle misst 40 × 34 m und bietet Platz für 384 Racks in vier Pods. Vor den Rack-Fronten liegen die **Kaltgänge** mit kühler Luft. Hinter den Racks liegen die eingehausten **Warmgänge**, aus denen die heiße Luft nach oben abgesaugt wird. Einen Doppelboden gibt es nicht: Strom und Glasfaser laufen über deinen Kopf, in 3,2 m und 2,75 m Höhe.

In den Pods 1, 2 und 4 rechnen die Compute-Racks, in Pod 3 liegen Petabytes an Daten. Zusammen brauchen die Geräte rund 4,6 MW. Jedes Rack trägt ein Schild wie H1-R07-12. So findet man jedes Gerät wieder.`,
      en: `You are entering Data Hall 1. Listen closely: the rushing sound comes from thousands of server fans and from the large fan walls at both ends of the hall.

The hall measures 40 × 34 m and has room for 384 racks in four pods. In front of the rack fronts are the **cold aisles** with cool air. Behind the racks are the contained **hot aisles**, from which the hot air is drawn upward. There is no raised floor: power and fiber run above your head, at 3.2 m and 2.75 m.

The compute racks work in pods 1, 2 and 4; pod 3 holds petabytes of data. Together the equipment needs about 4.6 MW. Every rack carries a label like H1-R07-12. That is how every device can be found again.`,
    },
    task: {
      de: "Lies das Schild am Ende einer Rack-Reihe. Erkläre deinem Nachbarn, was die einzelnen Teile der Bezeichnung bedeuten.",
      en: "Read the label at the end of a rack row. Explain to your neighbor what each part of the designation means.",
    },
  },

  rack: {
    title: { de: "Anatomie eines Racks", en: "Anatomy of a rack" },
    text: {
      de: `Vor dir steht ein typisches Compute-Rack. Es ist 2,3 m hoch und hat 48 Höheneinheiten zu je 44,45 mm. Beladen wiegt es rund eine Tonne.

Lies es von oben nach unten: Ganz oben kommt die Glasfaser an (U48). Darunter sitzt der **ToR-Switch**, der alle Server mit dem Netz verbindet (U47). Es folgen der Management-Switch (U46), die Kabelführung und dann 36 flache Server in U7 bis U42. Unten verschließen Blindblenden die freien Plätze.

Auf der Rückseite hängen zwei senkrechte Steckdosenleisten: **PDU A** und **PDU B**. Jeder Server ist an beide angeschlossen. Fällt ein Strompfad aus, läuft das Rack weiter.

Die Türen sind gelocht, damit die Luft hindurchströmt, und elektronisch verschlossen.`,
      en: `In front of you stands a typical compute rack. It is 2.3 m high and has 48 rack units of 44.45 mm each. Fully loaded it weighs about one tonne.

Read it from top to bottom: at the very top the fiber arrives (U48). Below it sits the **ToR switch**, which connects all servers to the network (U47). Then come the management switch (U46), the cable management and then 36 flat servers in U7 to U42. At the bottom, blanking panels close the free slots.

At the back hang two vertical power strips: **PDU A** and **PDU B**. Every server is connected to both. If one power path fails, the rack keeps running.

The doors are perforated so the air can flow through, and they are locked electronically.`,
    },
    task: {
      de: "Zähle die Server im Rack und prüfe, ob es 36 sind. Finde dann die Höheneinheiten mit Blindblenden. Warum sind sie wichtig?",
      en: "Count the servers in the rack and check whether there are 36. Then find the rack units with blanking panels. Why are they important?",
    },
  },

  server: {
    title: { de: "Ein Server von innen", en: "Inside a server" },
    text: {
      de: `Hier siehst du einen Server, in seine Einzelteile zerlegt. Vieles kennst du aus deinem PC, nur größer und doppelt: zwei CPUs mit je 96 Kernen, 24 Speicherriegel mit zusammen 1,5 TB, acht schnelle NVMe-SSDs vorne und eine 100-Gbit/s-Netzwerkkarte hinten.

Anders als dein PC hat der Server zwei Netzteile an zwei Strompfaden und acht Lüfter, die die Luft von vorne nach hinten ziehen. Fällt ein Teil aus, läuft er weiter.

Besonders ist der **BMC**: ein eigener kleiner Computer auf dem Mainboard. Über ein getrenntes Netz kann das Team den Server aus der Ferne einschalten, überwachen und aktualisieren. Ein Sicherheitschip prüft beim Start, ob die Firmware echt ist. So bleibt ein manipulierter Server außen vor.`,
      en: `Here you see a server taken apart into its components. You know many of them from your PC, just bigger and doubled: two CPUs with 96 cores each, 24 memory modules with 1.5 TB in total, eight fast NVMe SSDs at the front and a 100 Gbit/s network card at the back.

Unlike your PC, the server has two power supplies on two power paths and eight fans that pull the air from front to back. If one part fails, it keeps running.

The **BMC** is special: a separate small computer on the mainboard. Over a separate network the team can switch the server on remotely, monitor it and update it. At boot, a security chip checks whether the firmware is genuine. This way a manipulated server stays locked out.`,
    },
    task: {
      de: "Finde alle Bauteile, die doppelt oder mehrfach vorhanden sind. Welche davon kann man im laufenden Betrieb tauschen?",
      en: "Find all components that exist twice or several times. Which of them can be swapped while the server is running?",
    },
  },
});

// -----------------------------------------------------------------------------
// Tour-Stationen (C2): storage, aiHall, noc, lifecycle, finale
// -----------------------------------------------------------------------------
Object.assign(tour, {
  storage: {
    title: { de: "Speicher: Petabytes in Pod 3", en: "Storage: petabytes in pod 3" },
    text: {
      de: `Du stehst in Pod 3, dem Storage-Pod. Jedes Rack enthält 480 Festplatten zu je 24 TB, zusammen rund 11,5 Petabyte Rohkapazität. Das reicht für über zwei Millionen Spielfilme in HD.

Bei so vielen Platten fällt fast jeden Tag irgendwo eine aus. Trotzdem gehen keine Daten verloren. Der Trick heißt **Erasure Coding**: Jede Datei wird in Teile zerlegt und mit zusätzlichen Paritätsteilen über viele Racks verteilt. Selbst wenn mehrere Platten oder ein ganzes Rack ausfallen, lässt sich die Datei wiederherstellen.

Die Cloud bietet hier Objektspeicher (Dateien per HTTPS), Blockspeicher (virtuelle Festplatten) und Dateispeicher. Wichtig: Diese Redundanz schützt vor Hardware-Ausfällen, aber nicht vor versehentlichem Löschen. Dafür braucht man zusätzlich Backups.`,
      en: `You are standing in pod 3, the storage pod. Each rack holds 480 hard drives of 24 TB each, about 11.5 petabytes of raw capacity in total. That is enough for more than two million HD movies.

With so many drives, one fails somewhere almost every day. Still, no data is lost. The trick is called **erasure coding**: every file is split into fragments and spread across many racks together with extra parity fragments. Even if several drives or a whole rack fail, the file can be rebuilt.

Here the cloud offers object storage (files via HTTPS), block storage (virtual disks) and file storage. Important: this redundancy protects against hardware failures, but not against accidental deletion. For that you also need backups.`,
    },
    task: {
      de: "Rechne nach: 8 Gehäuse × 60 Festplatten × 24 TB = ? Vergleiche das Ergebnis mit dem Speicher deines Smartphones.",
      en: "Do the math: 8 enclosures × 60 drives × 24 TB = ? Compare the result with the storage of your smartphone.",
    },
  },

  aiHall: {
    title: { de: "Die KI-Halle", en: "The AI hall" },
    text: {
      de: `Willkommen in Halle 2. Sie ist so groß wie Halle 1, braucht aber fast doppelt so viel Strom: über 8 MW. Hier trainieren und betreiben Kunden große KI-Modelle.

Ein einziges GPU-Rack enthält 72 GPUs, wiegt rund 1,4 t und braucht etwa 120 kW. Das ist so viel wie acht Racks in Halle 1. Luft allein schafft diese Wärme nicht mehr weg. Deshalb fließt Wasser durch **Kühlplatten** direkt auf den Chips. Die Kühlverteiler (**CDUs**) trennen den Kühlkreis der Racks vom Kühlwasser des Gebäudes.

Achte auf die vielen Kabel: Im Rack verbindet NVLink alle GPUs. Zwischen den Racks sorgt ein extrem schnelles Netz (InfiniBand oder Ethernet mit RoCE) dafür, dass Tausende GPUs wie ein einziger Supercomputer zusammenarbeiten.`,
      en: `Welcome to Hall 2. It is as large as Hall 1 but needs almost twice as much power: more than 8 MW. Here customers train and run large AI models.

A single GPU rack holds 72 GPUs, weighs about 1.4 t and needs about 120 kW. That is as much as eight racks in Hall 1. Air alone can no longer remove this heat. That is why water flows through **cold plates** sitting directly on the chips. The coolant distribution units (**CDUs**) separate the cooling loop of the racks from the building's chilled water.

Look at all the cables: inside the rack, NVLink connects all GPUs. Between the racks, an extremely fast network (InfiniBand or Ethernet with RoCE) makes thousands of GPUs work together like one single supercomputer.`,
    },
    task: {
      de: "Finde die Leitungen für Vorlauf und Rücklauf des Kühlwassers. Woran erkennst du, welche welche ist?",
      en: "Find the coolant supply and return lines. How can you tell which one is which?",
    },
  },

  noc: {
    title: { de: "Die Leitwarte", en: "The operations center" },
    text: {
      de: `Du bist im **NOC**, dem Network Operations Center. Hier sitzt rund um die Uhr ein Team, das das ganze Rechenzentrum überwacht. Die Videowand zeigt live, was gerade passiert: Leistung der Hallen, PUE, Temperaturen, Datenverkehr und Alarme.

Im Normalbetrieb liegt der PUE-Wert bei rund 1,17. Das heißt: Für jedes Kilowatt, das die IT verbraucht, kommen nur 0,17 kW für Kühlung und Verluste dazu.

Fällt etwas aus, startet das **Incident Management**: Störung einstufen, Spezialisten in Rufbereitschaft alarmieren, beheben, Kunden informieren. Jede geplante Änderung durchläuft das **Change Management** mit Freigabe und Rückfallplan. Am DCIM-Arbeitsplatz sieht das Team jedes Gerät, jeden Sensor und jedes freie Kilowatt.`,
      en: `You are in the **NOC**, the network operations center. A team sits here around the clock and monitors the entire data center. The video wall shows live what is happening right now: power of the halls, PUE, temperatures, traffic and alarms.

In normal operation the PUE is about 1.17. This means: for every kilowatt the IT consumes, only 0.17 kW are added for cooling and losses.

When something fails, **incident management** starts: classify the fault, alert specialists on call, fix it, inform customers. Every planned change goes through **change management** with approval and a rollback plan. At the DCIM workstation the team sees every device, every sensor and every free kilowatt.`,
    },
    task: {
      de: "Lies auf der Videowand den aktuellen PUE-Wert und die IT-Leistung ab. Berechne daraus die Gesamtleistung des Gebäudes.",
      en: "Read the current PUE and the IT load from the video wall. Use them to calculate the total power of the building.",
    },
  },

  lifecycle: {
    title: { de: "Der Lebenszyklus der Hardware", en: "The hardware lifecycle" },
    text: {
      de: `Hier verfolgst du den Weg der Hardware von der Ankunft bis zum Ende. An der Anlieferung kommen fertige Racks per Lkw an. Sie werden geprüft, ausgepackt und erfasst. Im Raum für Integration und **Burn-in** laufen sie ein bis drei Tage unter Volllast, damit schwache Bauteile früh auffallen. Erst dann rollen sie in die Halle: Rack and Roll.

Nach etwa fünf bis sechs Jahren ist ein Server veraltet. Dazwischen fallen einzelne Teile aus. Das Ersatzteillager hält Festplatten, RAM und Netzteile bereit. An der ESD-Werkbank werden Teile getauscht.

Und am Ende? Datenträger verlassen das Gebäude nie im Ganzen. Sie werden entmagnetisiert und geschreddert, nach **DIN 66399** und mit lückenlosem Nachweis. Der Rest der Hardware geht ins Recycling.`,
      en: `Here you follow the path of the hardware from arrival to the end. Finished racks arrive by truck at the loading dock. They are inspected, unpacked and recorded. In the integration and **burn-in** room they run at full load for one to three days so that weak components fail early. Only then do they roll into the hall: rack and roll.

After about five to six years a server is outdated. In between, individual parts fail. The spare parts store keeps hard drives, RAM and power supplies ready. Parts are swapped at the ESD workbench.

And at the end? Storage media never leave the building in one piece. They are degaussed and shredded, according to **DIN 66399** and with a complete audit trail. The rest of the hardware goes to recycling.`,
    },
    task: {
      de: "Verfolge den Weg einer neuen Festplatte: Anlieferung → Integration → Halle → Lager → Vernichtung. Notiere an jeder Station, was mit ihr passiert.",
      en: "Follow the path of a new hard drive: loading dock → integration → hall → store → destruction. At each station, note what happens to it.",
    },
  },

  finale: {
    title: { de: "Geschafft: von der Glasfaser bis zur Fernwärme", en: "Done: from the fiber to district heating" },
    text: {
      de: `Du hast das ganze Rechenzentrum gesehen – von der Glasfaser im Boden bis zur Wärme im Fernwärmenetz. Fassen wir zusammen:

Daten kommen über zwei getrennte Glasfasertrassen in die Meet-Me-Rooms. Router, Firewalls und Load Balancer leiten sie über das Leaf-Spine-Netz zum ToR-Switch und zum Server. Dort rechnen CPUs und GPUs, Storage-Racks sichern die Daten mehrfach.

Strom kommt doppelt: über die Pfade A und B, abgesichert durch USV-Batterien und Notstromaggregate. Fast die ganze elektrische Energie wird am Ende zu Wärme. Lüfterwände, Kältemaschinen und Flüssigkühlung führen sie ab, und ein Teil heizt als Fernwärme Wohnungen.

Rund um die Uhr wachen Sicherheitsdienst und NOC über alles. Jetzt bist du dran: Teste dein Wissen im Quiz!`,
      en: `You have seen the entire data center – from the fiber in the ground to the heat in the district heating network. Let us sum up:

Data arrives through two separate fiber routes in the meet-me rooms. Routers, firewalls and load balancers guide it through the leaf-spine network to the ToR switch and the server. There CPUs and GPUs compute, and storage racks keep the data redundantly.

Power comes twice: over paths A and B, backed by UPS batteries and emergency generators. In the end, almost all electrical energy becomes heat. Fan walls, chillers and liquid cooling carry it away, and part of it heats homes as district heating.

Security staff and the NOC watch over everything around the clock. Now it is your turn: test your knowledge in the quiz!`,
    },
    task: {
      de: "Starte das Quiz im Menü. Erkläre danach in drei Sätzen, was im Rechenzentrum passiert, wenn du in einer App auf „Senden“ tippst.",
      en: "Start the quiz from the menu. Afterwards, explain in three sentences what happens in the data center when you tap “Send” in an app.",
    },
  },
});

// -----------------------------------------------------------------------------
// Quiz (10 Fragen, correct = Index 0–3)
// -----------------------------------------------------------------------------
quiz.push(
  {
    id: 'cmp1',
    q: { de: "Was bildet in der Cloud eine Region?", en: "What forms a region in the cloud?" },
    options: {
      de: ["Ein einzelnes Rechenzentrum mit zwei Datenhallen", "Mehrere Racks am selben ToR-Switch", "Mindestens drei Availability Zones, die einige Kilometer auseinanderliegen und schnell verbunden sind", "Alle Server eines Kunden, egal wo sie stehen"],
      en: ["A single data center with two data halls", "Several racks on the same ToR switch", "At least three availability zones that are several kilometers apart and connected by fast links", "All servers of one customer, wherever they are"],
    },
    correct: 2,
    explain: {
      de: "Eine Availability Zone ist ein Standort mit eigener Strom-, Kühl- und Netzversorgung – hier ein ganzer Campus. Mehrere AZs (mindestens drei) bilden eine Region. Durch den Abstand trifft ein Brand oder Stromausfall nie alle AZs gleichzeitig.",
      en: "An availability zone is a site with its own power, cooling and network – here a whole campus. Several AZs (at least three) form a region. Thanks to the distance, a fire or power outage never hits all AZs at the same time.",
    },
  },
  {
    id: 'cmp2',
    q: { de: "Auf einem Schild steht H1-R07-12-U22. U22 ist die Höheneinheit. Wie hoch ist eine Höheneinheit?", en: "A label reads H1-R07-12-U22. U22 is the rack unit. How tall is one rack unit?" },
    options: {
      de: ["19 Zoll = 482,6 mm", "44,45 mm (1,75 Zoll)", "60 mm", "1 Zoll = 25,4 mm"],
      en: ["19 inches = 482.6 mm", "44.45 mm (1.75 inches)", "60 mm", "1 inch = 25.4 mm"],
    },
    correct: 1,
    explain: {
      de: "Eine Höheneinheit (HE, englisch U) misst 1,75 Zoll = 44,45 mm. Ein 48-HE-Rack hat also gut 2,13 m Einbauraum. 19 Zoll ist dagegen die Breite der Frontplatten. Gezählt wird von unten: U1 ist ganz unten.",
      en: "One rack unit (U, German HE) measures 1.75 inches = 44.45 mm. A 48U rack therefore has a good 2.13 m of mounting space. 19 inches, by contrast, is the width of the front panels. Units are counted from the bottom: U1 is at the very bottom.",
    },
  },
  {
    id: 'cmp3',
    q: { de: "Warum werden leere Höheneinheiten im Rack mit Blindblenden verschlossen?", en: "Why are empty rack units closed with blanking panels?" },
    options: {
      de: ["Damit niemand Server stehlen kann", "Damit das Rack schwerer wird und stabiler steht", "Weil das Löschgas sonst nicht wirkt", "Damit warme Abluft nicht nach vorne zurückströmt und kalte Luft nicht ungenutzt durchrauscht"],
      en: ["So nobody can steal servers", "To make the rack heavier and more stable", "Because the extinguishing gas would not work otherwise", "So warm exhaust air does not flow back to the front and cold air does not rush through unused"],
    },
    correct: 3,
    explain: {
      de: "Ohne Blende entsteht eine Abkürzung für die Luft: Warme Abluft gelangt wieder vor die Server (Rezirkulation), oder gekühlte Luft strömt ungenutzt in den Warmgang (Bypass). Die Folge sind heißere Server, schnellere Lüfter und mehr Energieverbrauch.",
      en: "Without a panel the air takes a shortcut: warm exhaust air gets back in front of the servers (recirculation), or cooled air flows unused into the hot aisle (bypass). The result is hotter servers, faster fans and higher energy consumption.",
    },
  },
  {
    id: 'cmp4',
    q: { de: "Über welche moderne Schnittstelle steuert das Betriebsteam den BMC eines Servers?", en: "Which modern interface does the operations team use to control a server's BMC?" },
    options: {
      de: ["Redfish – eine REST-API über HTTPS mit JSON", "SMTP – über E-Mails an den Server", "Telnet über das Kundennetz", "Bluetooth direkt am Rack"],
      en: ["Redfish – a REST API over HTTPS with JSON", "SMTP – by sending e-mails to the server", "Telnet over the customer network", "Bluetooth directly at the rack"],
    },
    correct: 0,
    explain: {
      de: "Redfish ist der DMTF-Standard für Server-Management: eine REST-API über HTTPS mit JSON-Daten, gut automatisierbar. Das ältere IPMI (UDP-Port 623) hat bekannte Sicherheitsschwächen. Der BMC hängt immer in einem getrennten Management-Netz (Out-of-Band).",
      en: "Redfish is the DMTF standard for server management: a REST API over HTTPS with JSON data that is easy to automate. The older IPMI (UDP port 623) has known security weaknesses. The BMC is always connected to a separate management network (out-of-band).",
    },
  },
  {
    id: 'cmp5',
    q: { de: "Was leistet ECC-Arbeitsspeicher?", en: "What does ECC memory do?" },
    options: {
      de: ["Er komprimiert Daten, damit mehr in den RAM passt", "Er erkennt und korrigiert einzelne gekippte Bits automatisch", "Er speichert Daten auch ohne Strom dauerhaft", "Er verschlüsselt den Speicher gegen Hacker"],
      en: ["It compresses data so more fits into RAM", "It detects and automatically corrects single flipped bits", "It keeps data permanently even without power", "It encrypts memory against hackers"],
    },
    correct: 1,
    explain: {
      de: "ECC (Error Correction Code) speichert zusätzliche Prüfbits. Einzelne Bitfehler – z. B. durch kosmische Strahlung – werden korrigiert, Mehrfachfehler erkannt. Bei Tausenden Servern mit je 1,5 TB RAM wäre das ohne ECC ein ständiges Absturzrisiko.",
      en: "ECC (error correction code) stores extra check bits. Single-bit errors – e.g. caused by cosmic radiation – are corrected, multi-bit errors are detected. With thousands of servers with 1.5 TB of RAM each, running without ECC would be a constant crash risk.",
    },
  },
  {
    id: 'cmp6',
    q: { de: "Ein Speichersystem nutzt Erasure Coding 10+4. Was bedeutet das?", en: "A storage system uses erasure coding 10+4. What does that mean?" },
    options: {
      de: ["Jede Datei wird 14-mal komplett kopiert", "Nur 10 von 14 Festplatten sind eingeschaltet", "10 Datenteile plus 4 Paritätsteile: Beliebige 4 Teile dürfen ausfallen, bei nur 40 % Mehrbedarf", "Die Daten werden 10 Tage gespeichert und 4 Tage lang gesichert"],
      en: ["Every file is copied completely 14 times", "Only 10 of 14 hard drives are switched on", "10 data fragments plus 4 parity fragments: any 4 fragments may fail, with only 40 % overhead", "Data is stored for 10 days and backed up for 4 days"],
    },
    correct: 2,
    explain: {
      de: "Erasure Coding zerlegt die Daten in 10 Teile und berechnet 4 Paritätsteile. Aus beliebigen 10 der 14 Teile lässt sich alles wiederherstellen. Der Mehrbedarf beträgt 4 ÷ 10 = 40 % – viel weniger als bei dreifacher Replikation (200 %).",
      en: "Erasure coding splits the data into 10 fragments and calculates 4 parity fragments. Everything can be rebuilt from any 10 of the 14 fragments. The overhead is 4 ÷ 10 = 40 % – much less than with triple replication (200 %).",
    },
  },
  {
    id: 'cmp7',
    q: { de: "Warum werden die GPU-Racks in Halle 2 mit Wasser gekühlt?", en: "Why are the GPU racks in Hall 2 cooled with water?" },
    options: {
      de: ["Weil Wasser billiger ist als Strom", "Weil GPUs keine Lüfter vertragen", "Weil die Halle keine Lüfterwände hat", "Weil ein Rack rund 120 kW abgibt und Wasser pro Volumen etwa 3.500-mal so viel Wärme aufnimmt wie Luft"],
      en: ["Because water is cheaper than electricity", "Because GPUs cannot tolerate fans", "Because the hall has no fan walls", "Because one rack gives off about 120 kW and water absorbs about 3,500 times as much heat per volume as air"],
    },
    correct: 3,
    explain: {
      de: "Bei 120 kW pro Rack bräuchte man rund 24.000 m³ Luft pro Stunde – praktisch nicht machbar. Wasser transportiert Wärme viel besser. Kühlplatten direkt auf den Chips führen die Wärme ab, und der warme Rücklauf (rund 45 °C) eignet sich sogar für Fernwärme.",
      en: "At 120 kW per rack you would need about 24,000 m³ of air per hour – practically impossible. Water carries heat much better. Cold plates directly on the chips remove the heat, and the warm return water (about 45 °C) is even suitable for district heating.",
    },
  },
  {
    id: 'cmp8',
    q: { de: "Die Personenschleuse verlangt Ausweis, PIN und Fingerabdruck. Welche Faktoren sind das?", en: "The mantrap requires a badge, a PIN and a fingerprint. Which factors are these?" },
    options: {
      de: ["Besitz + Wissen + Biometrie", "Wissen + Wissen + Besitz", "Nur Besitz, weil alles an der Karte hängt", "Biometrie + Besitz + Standort"],
      en: ["Possession + knowledge + biometrics", "Knowledge + knowledge + possession", "Only possession, because everything depends on the card", "Biometrics + possession + location"],
    },
    correct: 0,
    explain: {
      de: "Der Ausweis ist etwas, das du besitzt, die PIN etwas, das du weißt, und der Fingerabdruck etwas, das du bist. Drei unterschiedliche Faktoren ergeben eine starke Mehr-Faktor-Authentifizierung: Ein Angreifer müsste alle drei gleichzeitig überwinden.",
      en: "The badge is something you have, the PIN something you know and the fingerprint something you are. Three different factors make strong multi-factor authentication: an attacker would have to defeat all three at the same time.",
    },
  },
  {
    id: 'cmp9',
    q: { de: "Warum laufen neue Racks vor dem Einbau 24 bis 72 Stunden unter Volllast (Burn-in)?", en: "Why do new racks run at full load for 24 to 72 hours (burn-in) before installation?" },
    options: {
      de: ["Damit sich der Staub aus der Verpackung verteilt", "Damit Frühausfälle, die laut Badewannenkurve am Anfang gehäuft auftreten, vor dem Kundenbetrieb passieren", "Damit sich die Garantiezeit verlängert", "Damit die Server ihre IP-Adressen lernen"],
      en: ["So the dust from the packaging spreads out", "So that early failures, which the bathtub curve shows are frequent at the start, happen before customer operation", "To extend the warranty period", "So the servers learn their IP addresses"],
    },
    correct: 1,
    explain: {
      de: "Elektronik fällt nach der Badewannenkurve aus: anfangs häufig (Fertigungsfehler), dann lange selten, am Ende durch Verschleiß. Der Burn-in holt die Frühausfälle in den Testbereich. Defekte Teile werden getauscht, bevor das Rack Kundendaten verarbeitet.",
      en: "Electronics fail along the bathtub curve: often at first (manufacturing defects), then rarely for a long time, and at the end due to wear-out. Burn-in pulls the early failures into the test area. Defective parts are replaced before the rack processes customer data.",
    },
  },
  {
    id: 'cmp10',
    q: { de: "Warum reicht ein Degausser (Entmagnetisierer) nicht aus, um SSDs sicher zu vernichten?", en: "Why is a degausser not enough to destroy SSDs securely?" },
    options: {
      de: ["Weil SSDs zu klein für das Gerät sind", "Weil das Magnetfeld nur bei Wärme wirkt", "Weil SSDs ihre Daten als elektrische Ladungen in Flash-Zellen speichern, nicht als Magnetisierung", "Weil verschlüsselte SSDs gar nicht vernichtet werden müssen"],
      en: ["Because SSDs are too small for the device", "Because the magnetic field only works when warm", "Because SSDs store their data as electrical charges in flash cells, not as magnetization", "Because encrypted SSDs do not need to be destroyed at all"],
    },
    correct: 2,
    explain: {
      de: "Ein Degausser zerstört magnetisch gespeicherte Daten auf Festplatten und Bändern. Flash-Speicher in SSDs speichert Ladungen und bleibt davon unberührt. Deshalb werden SSDs fein geschreddert – nach DIN 66399 (Kennbuchstabe E) und mit Vernichtungsprotokoll.",
      en: "A degausser destroys magnetically stored data on hard drives and tapes. Flash memory in SSDs stores charges and is not affected. That is why SSDs are shredded into fine particles – according to DIN 66399 (letter E) and with a certificate of destruction.",
    },
  },
);

// -----------------------------------------------------------------------------
// Glossar (Teil 1): Campus, Rack, Server-Hardware
// -----------------------------------------------------------------------------
Object.assign(glossary, {
  'Hyperscaler': {
    term: { de: "Hyperscaler", en: "Hyperscaler" },
    def: {
      de: "Cloud-Anbieter, der IT in sehr großem Maßstab betreibt: viele Rechenzentren weltweit mit Hunderttausenden Servern. Typisch sind standardisierte Hardware, eigene Netze und ein hoher Grad an Automatisierung.",
      en: "Cloud provider that runs IT at very large scale: many data centers worldwide with hundreds of thousands of servers. Typical features are standardized hardware, own networks and a high degree of automation.",
    },
  },
  'Region': {
    term: { de: "Region (Cloud)", en: "Region (cloud)" },
    def: {
      de: "Geografisches Gebiet, in dem ein Cloud-Anbieter mehrere Availability Zones betreibt – meist mindestens drei. Kunden wählen die Region z. B. nach Nähe zu den Nutzern oder nach Datenschutzanforderungen (Daten bleiben in der EU).",
      en: "Geographic area in which a cloud provider operates several availability zones – usually at least three. Customers choose a region e.g. by proximity to their users or by data protection requirements (data stays in the EU).",
    },
  },
  'Availability Zone': {
    term: { de: "Availability Zone (AZ)", en: "Availability zone (AZ)" },
    def: {
      de: "Ein oder mehrere Rechenzentren mit eigener Stromversorgung, Kühlung und Netzanbindung. Die AZs einer Region liegen einige Kilometer auseinander und sind über schnelle Glasfasern verbunden. Fällt eine AZ aus, laufen Anwendungen in den anderen weiter.",
      en: "One or more data centers with their own power supply, cooling and network connectivity. The AZs of a region are several kilometers apart and linked by fast fiber. If one AZ fails, applications keep running in the others.",
    },
  },
  'Rack': {
    term: { de: "Rack", en: "Rack" },
    def: {
      de: "Genormter Schrank für IT-Geräte, meist 19 Zoll breit und 42 bis 48 Höheneinheiten hoch. Ein Rack bündelt Server, Switches, Stromverteilung und Verkabelung. In Halle 1 misst jedes Rack 600 × 1.200 mm und ist für rund 15 kW ausgelegt.",
      en: "Standardized cabinet for IT equipment, usually 19 inches wide and 42 to 48 rack units high. A rack bundles servers, switches, power distribution and cabling. In Hall 1 every rack measures 600 × 1,200 mm and is designed for about 15 kW.",
    },
  },
  'Höheneinheit': {
    term: { de: "Höheneinheit (HE / U)", en: "Rack unit (U / HE)" },
    def: {
      de: "Maß für die Bauhöhe von Rack-Geräten: 1 HE = 1,75 Zoll = 44,45 mm. Ein 1-HE-Server ist also gut 4 cm hoch. Gezählt wird im Rack von unten nach oben, U1 ist ganz unten.",
      en: "Unit for the height of rack equipment: 1 U = 1.75 inches = 44.45 mm. So a 1U server is just over 4 cm tall. Units are counted from the bottom of the rack upward; U1 is at the very bottom.",
    },
  },
  '19 Zoll': {
    term: { de: "19 Zoll", en: "19-inch" },
    def: {
      de: "Standardbreite für Rack-Geräte: Die Frontplatte ist 19 Zoll (482,6 mm) breit, der Einbauraum zwischen den Profilen 450 mm. Genormt in EIA-310 und IEC 60297. Das offene Format Open Rack nutzt dagegen 21 Zoll.",
      en: "Standard width for rack equipment: the front panel is 19 inches (482.6 mm) wide, the mounting space between the posts 450 mm. Standardized in EIA-310 and IEC 60297. The open format Open Rack uses 21 inches instead.",
    },
  },
  'Blindblende': {
    term: { de: "Blindblende", en: "Blanking panel" },
    def: {
      de: "Abdeckung für leere Höheneinheiten im Rack. Sie verhindert, dass warme Abluft nach vorne zurückströmt (Rezirkulation) oder gekühlte Luft ungenutzt in den Warmgang gelangt (Bypass). Günstig, werkzeuglos montiert und sehr wirksam.",
      en: "Cover for empty rack units. It prevents warm exhaust air from flowing back to the front (recirculation) and cooled air from escaping unused into the hot aisle (bypass). Cheap, tool-less and very effective.",
    },
  },
  'Server': {
    term: { de: "Server", en: "Server" },
    def: {
      de: "Computer, der Dienste für andere Rechner bereitstellt, z. B. Webseiten, Datenbanken oder virtuelle Maschinen. Rechenzentrums-Server sind auf Dauerbetrieb, Redundanz (zwei Netzteile, ECC-RAM) und Fernwartung (BMC) ausgelegt.",
      en: "Computer that provides services to other computers, e.g. websites, databases or virtual machines. Data center servers are built for continuous operation, redundancy (two power supplies, ECC RAM) and remote management (BMC).",
    },
  },
  'BMC': {
    term: { de: "BMC (Baseboard Management Controller)", en: "BMC (baseboard management controller)" },
    def: {
      de: "Eigener kleiner Rechner auf dem Server-Mainboard mit eigenem Netzanschluss ins Management-Netz. Er schaltet den Server ein und aus, liest Sensoren, stellt eine Remote-Konsole bereit und aktualisiert Firmware – auch wenn der Server ausgeschaltet ist.",
      en: "Separate small computer on the server mainboard with its own port into the management network. It switches the server on and off, reads sensors, provides a remote console and updates firmware – even when the server is switched off.",
    },
  },
  'Redfish': {
    term: { de: "Redfish", en: "Redfish" },
    def: {
      de: "Moderner Standard der DMTF für das Server-Management. Redfish ist eine REST-API über HTTPS mit JSON-Daten und löst das ältere IPMI ab. Beispiel: GET /redfish/v1/Systems liefert die Liste der verwalteten Systeme.",
      en: "Modern DMTF standard for server management. Redfish is a REST API over HTTPS with JSON data and replaces the older IPMI. Example: GET /redfish/v1/Systems returns the list of managed systems.",
    },
  },
  'IPMI': {
    term: { de: "IPMI", en: "IPMI" },
    def: {
      de: "Intelligent Platform Management Interface: älterer Standard (seit 1998) für die Fernwartung von Servern über den BMC, meist über UDP-Port 623. Wegen bekannter Sicherheitsschwächen wird IPMI durch Redfish ersetzt. Es darf nie aus dem Internet erreichbar sein.",
      en: "Intelligent Platform Management Interface: older standard (since 1998) for remote server management via the BMC, usually over UDP port 623. Because of known security weaknesses, IPMI is being replaced by Redfish. It must never be reachable from the internet.",
    },
  },
  'TPM': {
    term: { de: "TPM (Trusted Platform Module)", en: "TPM (trusted platform module)" },
    def: {
      de: "Sicherheitschip nach dem Standard TPM 2.0. Er bewahrt kryptografische Schlüssel geschützt auf und misst beim Start jeden Schritt (Measured Boot). So kann ein Server nachweisen, dass seine Firmware unverändert ist (Remote Attestation).",
      en: "Security chip following the TPM 2.0 standard. It stores cryptographic keys securely and measures every step at boot (measured boot). This lets a server prove that its firmware is unmodified (remote attestation).",
    },
  },
  'Root of Trust': {
    term: { de: "Root of Trust (Vertrauensanker)", en: "Root of trust" },
    def: {
      de: "Hardware-Baustein, dem das System bedingungslos vertraut. Er prüft beim Einschalten als Erstes die Signatur der Firmware und lässt nur echte, unveränderte Software starten. Darauf baut die ganze Vertrauenskette (Chain of Trust) auf.",
      en: "Hardware component that the system trusts unconditionally. At power-on it is the first to check the firmware signature and only lets genuine, unmodified software start. The entire chain of trust is built on it.",
    },
  },
  'NVMe': {
    term: { de: "NVMe", en: "NVMe" },
    def: {
      de: "Non-Volatile Memory Express: Protokoll, das Flash-Speicher direkt über PCIe an die CPU anbindet. Es arbeitet mit vielen parallelen Warteschlangen und ist viel schneller als SATA oder SAS. NVMe over Fabrics (NVMe-oF) überträgt NVMe-Befehle über das Netzwerk.",
      en: "Non-Volatile Memory Express: protocol that connects flash memory directly to the CPU via PCIe. It works with many parallel queues and is much faster than SATA or SAS. NVMe over Fabrics (NVMe-oF) carries NVMe commands over the network.",
    },
  },
  'E1.S': {
    term: { de: "E1.S", en: "E1.S" },
    def: {
      de: "Bauform für Rechenzentrums-SSDs aus der EDSFF-Familie (Enterprise and Data Center Standard Form Factor). Die schmalen Module (rund 32 mm breit) lassen sich gut kühlen, sind hot-swap-fähig und passen zu acht oder mehr in einen 1-HE-Server.",
      en: "Form factor for data center SSDs from the EDSFF family (Enterprise and Data Center Standard Form Factor). The slim modules (about 32 mm wide) are easy to cool, hot-swappable and fit eight or more into a 1U server.",
    },
  },
  'ECC': {
    term: { de: "DIMM / ECC", en: "DIMM / ECC" },
    def: {
      de: "Ein DIMM (Dual Inline Memory Module) ist ein Arbeitsspeicher-Riegel. ECC (Error Correction Code) ergänzt Prüfbits, mit denen einzelne Bitfehler automatisch korrigiert und Mehrfachfehler erkannt werden. Server nutzen fast immer ECC-RDIMMs.",
      en: "A DIMM (dual inline memory module) is a memory module. ECC (error correction code) adds check bits that automatically correct single-bit errors and detect multi-bit errors. Servers almost always use ECC RDIMMs.",
    },
  },
  'Hot-Swap': {
    term: { de: "Hot-Swap", en: "Hot-swap" },
    def: {
      de: "Tausch eines Bauteils im laufenden Betrieb, ohne den Server auszuschalten. Typisch für SSDs, Netzteile und Lüfter. Voraussetzung ist Redundanz: Ein zweites Bauteil übernimmt, während das erste getauscht wird.",
      en: "Replacing a component during operation without switching the server off. Typical for SSDs, power supplies and fans. It requires redundancy: a second component takes over while the first one is being replaced.",
    },
  },
});

// -----------------------------------------------------------------------------
// Glossar (Teil 2): Cloud, Speicher, KI, Betrieb, Sicherheit
// -----------------------------------------------------------------------------
Object.assign(glossary, {
  'Virtualisierung': {
    term: { de: "Virtualisierung", en: "Virtualization" },
    def: {
      de: "Technik, die physische Hardware in mehrere logische Einheiten aufteilt. Auf einem Server laufen so viele virtuelle Maschinen (VMs) mit eigenen Betriebssystemen, voneinander isoliert. Vorteile: bessere Auslastung, schnelle Bereitstellung und Live-Migration.",
      en: "Technology that divides physical hardware into several logical units. This way many virtual machines (VMs) with their own operating systems run on one server, isolated from each other. Benefits: better utilization, fast provisioning and live migration.",
    },
  },
  'Hypervisor': {
    term: { de: "Hypervisor", en: "Hypervisor" },
    def: {
      de: "Software, die virtuelle Maschinen erzeugt und die Hardware zwischen ihnen aufteilt. Typ 1 läuft direkt auf der Hardware (z. B. KVM oder ESXi), Typ 2 als Programm auf einem Betriebssystem (z. B. VirtualBox). Clouds nutzen Typ 1.",
      en: "Software that creates virtual machines and shares the hardware among them. Type 1 runs directly on the hardware (e.g. KVM or ESXi), type 2 as a program on an operating system (e.g. VirtualBox). Clouds use type 1.",
    },
  },
  'Container': {
    term: { de: "Container", en: "Container" },
    def: {
      de: "Leichtgewichtige Laufzeitumgebung für Anwendungen. Container teilen sich den Kernel des Host-Betriebssystems, bringen aber ihre eigenen Bibliotheken mit und starten in Sekunden. Große Mengen von Containern werden meist mit Kubernetes orchestriert.",
      en: "Lightweight runtime environment for applications. Containers share the kernel of the host operating system but bring their own libraries and start within seconds. Large numbers of containers are usually orchestrated with Kubernetes.",
    },
  },
  'Mandantenfähigkeit': {
    term: { de: "Mandantenfähigkeit", en: "Multi-tenancy" },
    def: {
      de: "Viele Kunden (Mandanten) nutzen dieselbe Hardware und Software, sind aber strikt voneinander getrennt. Keiner sieht die Daten oder das Netz eines anderen. Umgesetzt wird das u. a. mit Hypervisor, virtuellen Netzen und Verschlüsselung.",
      en: "Many customers (tenants) use the same hardware and software but are strictly separated from each other. Nobody can see another tenant's data or network. This is achieved with hypervisors, virtual networks and encryption, among other things.",
    },
  },
  'Objektspeicher': {
    term: { de: "Objektspeicher", en: "Object storage" },
    def: {
      de: "Speicherart, die Daten als Objekte mit Metadaten und eindeutiger ID in „Buckets“ ablegt – ohne Ordnerhierarchie. Der Zugriff erfolgt per HTTPS über eine REST-API (meist S3-kompatibel). Ideal für sehr große Datenmengen wie Fotos, Videos oder Backups.",
      en: "Type of storage that keeps data as objects with metadata and a unique ID in “buckets” – without a folder hierarchy. Access is via HTTPS through a REST API (usually S3-compatible). Ideal for very large amounts of data such as photos, videos or backups.",
    },
  },
  'Erasure Coding': {
    term: { de: "Erasure Coding", en: "Erasure coding" },
    def: {
      de: "Verfahren gegen Datenverlust: Daten werden in k Teile zerlegt, dazu kommen m Paritätsteile. Beliebige m Teile dürfen ausfallen. Bei 10+4 beträgt der Mehrbedarf nur 40 % – statt 200 % bei dreifacher Replikation.",
      en: "Method against data loss: data is split into k fragments, plus m parity fragments. Any m fragments may fail. With 10+4 the overhead is only 40 % – instead of 200 % with triple replication.",
    },
  },
  'Replikation': {
    term: { de: "Replikation", en: "Replication" },
    def: {
      de: "Mehrfaches Speichern derselben Daten an verschiedenen Orten, z. B. drei Kopien in drei Racks oder in zwei Availability Zones. Schützt vor Hardware-Ausfällen, aber nicht vor versehentlichem Löschen – dafür braucht man Backups.",
      en: "Storing the same data several times in different places, e.g. three copies in three racks or in two availability zones. It protects against hardware failures but not against accidental deletion – that requires backups.",
    },
  },
  'GPU': {
    term: { de: "GPU", en: "GPU" },
    def: {
      de: "Graphics Processing Unit: Prozessor mit Tausenden einfachen Rechenwerken, die parallel arbeiten. Ursprünglich für Grafik gebaut, heute der wichtigste Baustein für KI. Rechenzentrums-GPUs haben eigenen schnellen Speicher (HBM) und werden oft flüssig gekühlt.",
      en: "Graphics processing unit: processor with thousands of simple arithmetic units working in parallel. Originally built for graphics, today the most important building block for AI. Data center GPUs have their own fast memory (HBM) and are often liquid-cooled.",
    },
  },
  'Training/Inferenz': {
    term: { de: "Training / Inferenz", en: "Training / inference" },
    def: {
      de: "Beim Training lernt ein KI-Modell aus großen Datenmengen – oft auf Tausenden GPUs über Wochen. Bei der Inferenz wendet das fertige Modell das Gelernte an und beantwortet Anfragen, z. B. in einem Chatbot.",
      en: "During training, an AI model learns from large amounts of data – often on thousands of GPUs for weeks. During inference, the finished model applies what it has learned and answers requests, e.g. in a chatbot.",
    },
  },
  'NOC': {
    term: { de: "NOC (Leitwarte)", en: "NOC (network operations center)" },
    def: {
      de: "Network Operations Center: zentrale Leitwarte, in der ein Team rund um die Uhr Netz, Server, Strom und Kühlung überwacht, Störungen bearbeitet (Incident Management) und Änderungen koordiniert (Change Management).",
      en: "Network operations center: central control room in which a team monitors network, servers, power and cooling around the clock, handles faults (incident management) and coordinates changes (change management).",
    },
  },
  'DCIM': {
    term: { de: "DCIM", en: "DCIM" },
    def: {
      de: "Data Center Infrastructure Management: Software, die alle Geräte, Standorte, Sensoren und Energiewerte eines Rechenzentrums erfasst. Sie dient zur Überwachung, zur Kapazitätsplanung und für Berichte, z. B. über den PUE.",
      en: "Data center infrastructure management: software that records all devices, locations, sensors and energy values of a data center. It is used for monitoring, capacity planning and reports, e.g. on the PUE.",
    },
  },
  'Burn-in': {
    term: { de: "Burn-in", en: "Burn-in" },
    def: {
      de: "Belastungstest neuer Hardware vor dem Einsatz, meist 24 bis 72 Stunden unter Volllast. Er deckt Frühausfälle auf, die laut Badewannenkurve besonders am Anfang der Lebensdauer auftreten.",
      en: "Stress test of new hardware before use, usually 24 to 72 hours at full load. It reveals early failures, which according to the bathtub curve occur especially at the beginning of the service life.",
    },
  },
  'RMA': {
    term: { de: "RMA", en: "RMA" },
    def: {
      de: "Return Merchandise Authorization: Rücksendeverfahren für defekte Teile an den Hersteller, meist im Rahmen der Garantie. Jede Rücksendung bekommt eine Vorgangsnummer. Datenträger werden aus Datenschutzgründen nie zurückgeschickt, sondern vor Ort vernichtet.",
      en: "Return merchandise authorization: return procedure for defective parts to the manufacturer, usually under warranty. Every return gets a case number. For data protection reasons, storage media are never sent back but destroyed on site.",
    },
  },
  'Vereinzelungsanlage': {
    term: { de: "Vereinzelungsanlage (Mantrap)", en: "Mantrap (personnel interlock)" },
    def: {
      de: "Schleuse mit zwei gegeneinander verriegelten Türen, die immer nur eine Person durchlässt. Sensoren erkennen eine zweite Person (Tailgating). Der Zutritt erfolgt meist mit Mehr-Faktor-Authentifizierung.",
      en: "Booth with two interlocked doors that only lets one person through at a time. Sensors detect a second person (tailgating). Access usually requires multi-factor authentication.",
    },
  },
  'MFA': {
    term: { de: "Mehr-Faktor-Authentifizierung (MFA)", en: "Multi-factor authentication (MFA)" },
    def: {
      de: "Anmeldung mit mindestens zwei unterschiedlichen Faktoren: Wissen (Passwort, PIN), Besitz (Karte, Token, Smartphone) und Biometrie (Fingerabdruck, Iris). Ein gestohlener Faktor allein reicht dann nicht für den Zugang.",
      en: "Authentication with at least two different factors: knowledge (password, PIN), possession (card, token, smartphone) and biometrics (fingerprint, iris). A single stolen factor is then not enough to gain access.",
    },
  },
  'DIN 66399': {
    term: { de: "Datenträgervernichtung (DIN 66399)", en: "Media destruction (DIN 66399)" },
    def: {
      de: "Norm für die Vernichtung von Datenträgern. Sie definiert drei Schutzklassen und sieben Sicherheitsstufen, mit Kennbuchstaben für die Datenträgerart: z. B. P für Papier, H für Festplatten und E für elektronische Datenträger wie SSDs. Je höher die Stufe, desto kleiner die Partikel.",
      en: "Standard for the destruction of storage media. It defines three protection classes and seven security levels, with letters for the type of medium: e.g. P for paper, H for hard drives and E for electronic media such as SSDs. The higher the level, the smaller the particles.",
    },
  },
});

export default { hotspots, tour, quiz, glossary };
