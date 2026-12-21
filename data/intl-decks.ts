import type { IntlLang } from '../lib/seo';

export type HeatLevel = 1 | 2 | 3 | 4;

export interface IntlCard {
  id: string;
  level: HeatLevel;
  text: string;
  tip: string;
}

export interface IntlLocaleData {
  lang: IntlLang;
  nativeName: string;
  flag: string;
  badge: string;
  h1: string;
  lead: string;
  ctaRoom: string;
  ctaDeck: string;
  trustItems: string[];
  howTitle: string;
  howSub: string;
  steps: { title: string; body: string }[];
  deckTitle: string;
  deckSub: string;
  levelLabels: Record<HeatLevel, string>;
  allLevelsLabel: string;
  voteYes: string;
  voteMaybe: string;
  voteNo: string;
  progressLabel: (done: number, total: number, yesCount: number) => string;
  simulateMatchBtn: string;
  resetDeckBtn: string;
  matchTitle: string;
  matchSub: string;
  matchUnlockedNote: string;
  lockedCardHint: string;
  paywallTitle: string;
  paywallSub: string;
  eveningPrice: string;
  eveningLabel: string;
  foreverPrice: string;
  foreverLabel: string;
  codePlaceholder: string;
  codeBtn: string;
  codeHint: string;
  codeOk: string;
  codeErr: string;
  guidesTitle: string;
  guidesAllLink: string;
  relatedGuideSlugs: string[];
  cards: IntlCard[];
}

export const INTL_LOCALES: Record<IntlLang, IntlLocaleData> = {
  de: {
    lang: 'de',
    nativeName: 'Deutsch',
    flag: '🇩🇪',
    badge: '18+ · Zwei Handys · Niemand sieht dein „Nein“',
    h1: 'YesYes — Das geheime Wünsche-Spiel für Paare',
    lead: 'Beantwortet getrennt auf euren Handys, worauf ihr heute Abend Lust habt. Nur eure gemeinsamen „Ja“-Momente landen im persönlichen Karten-Deck — stilvoll, zärtlich und ohne Peinlichkeit.',
    ctaRoom: '2-Handy-Raum starten →',
    ctaDeck: 'Mini-Deck ausprobieren',
    trustItems: [
      'Keine Registrierung nötig',
      'Nur gemeinsame Matches werden gezeigt',
      'DSGVO-konform · EU-Cookies Opt-In',
    ],
    howTitle: 'So funktioniert ein Abend mit YesYes',
    howSub: 'In 30 Sekunden startklar — ob auf dem Sofa, im Boutique-Hotel oder im Urlaub.',
    steps: [
      {
        title: '1. Raum auf zwei Handys öffnen',
        body: 'Teile den Link oder QR-Code mit deinem Partner. Jeder sieht nur seinen eigenen Bildschirm.',
      },
      {
        title: '2. Geheim „Ja“, „Vielleicht“ oder „Nein“ wählen',
        body: 'Ehrlichkeit ohne Druck: Alles, was nur einer möchte, bleibt für immer unsichtbar.',
      },
      {
        title: '3. Aus euren Matches ziehen',
        body: 'Aus euren Überschneidungen entsteht ein maßgeschneidertes Deck von sanft bis mutig.',
      },
    ],
    deckTitle: 'Geheimer Wünsche-Sampler (16 Karten)',
    deckSub: 'Teste den Ton von YesYes direkt hier — wähle eine Stufe oder spiele alle vier Intensitäten durch.',
    levelLabels: {
      1: '1 · Sanft',
      2: '2 · Warm',
      3: '3 · Heiß',
      4: '4 · Mutig',
    },
    allLevelsLabel: 'Alle Stufen',
    voteYes: '♥ Ja, will ich',
    voteMaybe: '✦ Vielleicht',
    voteNo: '× Heute nicht',
    progressLabel: (done, total, yesCount) =>
      `Bearbeitet: ${done} / ${total} · Deine geheimen „Ja“-Karten: ${yesCount}`,
    simulateMatchBtn: 'Partner-Match anzeigen',
    resetDeckBtn: 'Neu mischen',
    matchTitle: 'Eure gemeinsamen Matches',
    matchSub: 'Genau so sieht euer Ergebnis-Bildschirm nach dem geheimen Check aus — nur gegenseitige Treffer.',
    matchUnlockedNote: 'Vollzugang aktiv — alle 4 Stufen & Themen-Decks freigeschaltet.',
    lockedCardHint: 'Weitere Matches im kompletten Deck freischalten',
    paywallTitle: 'Volles Deck für eure Date-Night',
    paywallSub: 'Einmalig zahlen, kein Abo — sofort auf beiden Handys nutzbar.',
    eveningPrice: '€4.99',
    eveningLabel: 'Abend-Pass · 7 Tage',
    foreverPrice: '€9.99',
    foreverLabel: 'Für immer · alle Decks',
    codePlaceholder: 'Zugangscode (z. B. YESYES2027)',
    codeBtn: 'Einlösen',
    codeHint: 'Demo-Code zum Testen: YESYES2027',
    codeOk: 'Code akzeptiert! Alle Stufen und Bonus-Decks sind jetzt freigeschaltet.',
    codeErr: 'Dieser Code wurde nicht erkannt. Teste YESYES2027.',
    guidesTitle: 'Guides & Ideen für Paare auf Deutsch',
    guidesAllLink: 'Alle 20 Guides ansehen →',
    relatedGuideSlugs: ['spiele-fuer-paare-zuhause', 'date-night-ideen-fuer-paare'],
    cards: [
      { id: 'de-1', level: 1, text: 'Schaut euch 60 Sekunden lang schweigend in die Augen und haltet dabei beide Hände.', tip: 'Handys weglegen, warmes Licht anlassen — wirkt stärker als gedacht.' },
      { id: 'de-2', level: 1, text: 'Erzähle deinem Partner drei kleine Momente dieser Woche, in denen er oder sie besonders anziehend war.', tip: 'Konkrete Details schlagen allgemeine Komplimente.' },
      { id: 'de-3', level: 1, text: 'Langsame 5-Minuten-Nacken- und Schultermassage — ohne ein einziges Wort.', tip: 'Ruhige Musik im Hintergrund macht es sofort wie im Spa.' },
      { id: 'de-4', level: 1, text: 'Wählt zusammen einen Song und tanzt im Wohnzimmer ganz eng — wie beim ersten Urlaub.', tip: 'Barfuß und bei gedimmtem Licht.' },
      { id: 'de-5', level: 2, text: 'Verbinde deinem Partner für zwei Minuten die Augen und berühre sanft Gesicht, Hals und Handgelenke.', tip: 'Wechsle zwischen Fingerspitzen und warmem Atem.' },
      { id: 'de-6', level: 2, text: 'Flüstere deinem Partner ins Ohr, worauf du dich heute Abend am meisten freust.', tip: 'Langsam sprechen — die Spannung liegt in den Pausen.' },
      { id: 'de-7', level: 2, text: 'Drei Küsse an drei unerwarteten Stellen, die nichts mit den Lippen zu tun haben.', tip: 'Schlüsselbein, Handgelenk, Nacken — du entscheidest.' },
      { id: 'de-8', level: 2, text: 'Lies deinem Partner einen kurzen, sinnlichen Satz aus deiner Fantasie vor — ganz ruhig und ohne Lachen.', tip: 'Ehrlichkeit erzeugt sofort Nähe.' },
      { id: 'de-9', level: 3, text: 'Führe die Hände deines Partners genau dorthin, wo du heute Abend am liebsten berührt werden möchtest.', tip: 'Keine Worte nötig — nur sanftes Führen.' },
      { id: 'de-10', level: 3, text: 'Eine Minute lang nur langsame, tiefe Küsse — wer zuerst abbricht, erfüllt dem anderen einen Wunsch.', tip: 'Nehmt euch bewusst Zeit statt zu hetzen.' },
      { id: 'de-11', level: 3, text: 'Wähle ein Kleidungsstück, das dein Partner langsam und im Takt der Musik ablegen darf.', tip: 'Blickkontakt halten macht die Szene besonders intensiv.' },
      { id: 'de-12', level: 3, text: 'Tauscht für fünf Minuten die Rollen: Einer lehnt sich zurück und genießt, der andere übernimmt komplett die Regie.', tip: 'Nach fünf Minuten wird gewechselt.' },
      { id: 'de-13', level: 4, text: 'Szenenwechsel: Verlegt die nächste Viertelstunde spontan in einen Raum, in dem ihr selten zu zweit seid.', tip: 'Neue Umgebung weckt sofort neue Energie.' },
      { id: 'de-14', level: 4, text: 'Wunsch-Gutschein für heute Nacht: Jeder schreibt eine geheime Bitte auf, die sofort eingelöst werden darf.', tip: 'Nur Dinge, bei denen sich beide vollkommen wohlfühlen.' },
      { id: 'de-15', level: 4, text: 'Spielt ein kurzes Kennenlern-Szenario im Hotel-Bar-Stil — als würdet ihr euch heute zum ersten Mal verführen.', tip: 'Neue Namen, ein Drink und frischer Flirt.' },
      { id: 'de-16', level: 4, text: 'Zeitlupe: Alles, was ihr in den nächsten zehn Minuten tut, geschieht bewusst halb so schnell wie sonst.', tip: 'Verlangsamung steigert jede Berührung.' },
    ],
  },

  es: {
    lang: 'es',
    nativeName: 'Español',
    flag: '🇪🇸',
    badge: '18+ · Dos móviles · Nadie ve tus «no»',
    h1: 'YesYes — El juego secreto de deseos para parejas',
    lead: 'Responded por separado en vuestros teléfonos qué os apetece esta noche. Solo vuestros «sí» compartidos entran en la baraja — romántico, sensual y sin incomodidades.',
    ctaRoom: 'Abrir sala en 2 móviles →',
    ctaDeck: 'Probar mini-baraja',
    trustItems: [
      'Sin registro ni descargas',
      'Solo se muestran las coincidencias',
      'Privacidad RGPD · Cookies bajo tu control',
    ],
    howTitle: 'Así funciona una noche con YesYes',
    howSub: 'Listo en 30 segundos — en el sofá de casa, en una escapada o en un hotel boutique.',
    steps: [
      {
        title: '1. Cread una sala en dos móviles',
        body: 'Comparte el enlace o el código QR con tu pareja. Cada uno ve únicamente su propia pantalla.',
      },
      {
        title: '2. Elegid en secreto «Sí», «Tal vez» o «No»',
        body: 'Total sinceridad sin presión: cualquier carta que no coincida desaparece en silencio.',
      },
      {
        title: '3. Jugad con vuestra baraja privada',
        body: 'Vuestras coincidencias crean una secuencia de retos desde lo más tierno hasta lo más atrevido.',
      },
    ],
    deckTitle: 'Muestra secreta de deseos (16 cartas)',
    deckSub: 'Siente el tono de YesYes ahora mismo: filtra por intensidad o recorre los 4 niveles.',
    levelLabels: {
      1: '1 · Suave',
      2: '2 · Cálido',
      3: '3 · Intenso',
      4: '4 · Atrevido',
    },
    allLevelsLabel: 'Todos los niveles',
    voteYes: '♥ Sí, quiero',
    voteMaybe: '✦ Tal vez',
    voteNo: '× Hoy no',
    progressLabel: (done, total, yesCount) =>
      `Vistas: ${done} / ${total} · Tus «sí» secretos: ${yesCount}`,
    simulateMatchBtn: 'Ver coincidencias de pareja',
    resetDeckBtn: 'Barajar de nuevo',
    matchTitle: 'Vuestras coincidencias secretas',
    matchSub: 'Así aparece la pantalla de resultados tras el cuestionario: únicamente deseos mutuos.',
    matchUnlockedNote: 'Acceso completo activo — los 4 niveles y mazos especiales están desbloqueados.',
    lockedCardHint: 'Desbloquea el resto de coincidencias en la baraja completa',
    paywallTitle: 'Baraja completa para vuestra cita',
    paywallSub: 'Pago único, sin suscripciones — disponible al instante en ambos teléfonos.',
    eveningPrice: '€4.99',
    eveningLabel: 'Pase Noche · 7 días',
    foreverPrice: '€9.99',
    foreverLabel: 'Para siempre · todo',
    codePlaceholder: 'Código de acceso (ej. YESYES2027)',
    codeBtn: 'Activar',
    codeHint: 'Código de prueba: YESYES2027',
    codeOk: '¡Código activado! Ya tienes todos los niveles y cartas desbloqueados.',
    codeErr: 'Código no válido. Prueba con YESYES2027.',
    guidesTitle: 'Guías e ideas para parejas en español',
    guidesAllLink: 'Ver las 20 guías →',
    relatedGuideSlugs: ['juegos-para-parejas-en-casa', 'ideas-cita-romantica-en-casa'],
    cards: [
      { id: 'es-1', level: 1, text: 'Miraos a los ojos durante un minuto completo en silencio, entrelazando las manos.', tip: 'Luz tenue y móviles boca abajo: la conexión cambia en segundos.' },
      { id: 'es-2', level: 1, text: 'Dile a tu pareja tres pequeños gestos de esta semana que te hicieron sonreír o sentir atracción.', tip: 'Cuanto más concreto sea el detalle, más emociona.' },
      { id: 'es-3', level: 1, text: 'Un masaje lento de cinco minutos en cuello y hombros sin decir ni una palabra.', tip: 'Añade una canción suave para crear ambiente de spa.' },
      { id: 'es-4', level: 1, text: 'Poned una canción lenta y bailad pegados en el salón como si estuvierais solos en un hotel.', tip: 'Descalzos y sin prisas.' },
      { id: 'es-5', level: 2, text: 'Cubre suavemente los ojos de tu pareja durante dos minutos y recorre con tus dedos su rostro y cuello.', tip: 'Alterna caricias suaves con tu respiración cerca de la piel.' },
      { id: 'es-6', level: 2, text: 'Susurra al oído de tu pareja qué es lo que más deseas compartir esta noche.', tip: 'Habla despacio: la pausa crea complicidad.' },
      { id: 'es-7', level: 2, text: 'Tres besos lentos en tres zonas inesperadas que no sean los labios.', tip: 'Clavícula, muñeca, nuca — sorprende sin avisar.' },
      { id: 'es-8', level: 2, text: 'Confiesa una fantasía elegante o un lugar donde siempre has querido vivir una escapada a solas.', tip: 'Hablar sin filtros despierta la imaginación.' },
      { id: 'es-9', level: 3, text: 'Guía las manos de tu pareja exactamente hacia donde más te apetece sentir sus caricias hoy.', tip: 'Sin explicaciones largas: deja que el tacto marque el ritmo.' },
      { id: 'es-10', level: 3, text: 'Un minuto entero de besos lentos y profundos; quien rompa el contacto primero concede un deseo.', tip: 'Respirad al mismo ritmo y alargad el momento.' },
      { id: 'es-11', level: 3, text: 'Elige una prenda que tu pareja pueda quitarse despacio al ritmo de la música.', tip: 'Mantener la mirada multiplica la tensión.' },
      { id: 'es-12', level: 3, text: 'Cinco minutos de control total: uno se recuesta y disfruta mientras el otro dirige cada caricia.', tip: 'Después, cambiad los papeles.' },
      { id: 'es-13', level: 4, text: 'Cambio de escenario: llevad los próximos quince minutos a un rincón de la casa poco habitual.', tip: 'Romper la rutina despierta la chispa al instante.' },
      { id: 'es-14', level: 4, text: 'Vale secreto de medianoche: cada uno escribe una petición especial para cumplirla esta misma noche.', tip: 'Siempre desde el deseo mutuo y la complicidad.' },
      { id: 'es-15', level: 4, text: 'Jugad a conoceros de nuevo en el bar de un hotel: nombres ficticios, una copa y flirteo desde cero.', tip: 'Cinco minutos de juego bastan para encender el ambiente.' },
      { id: 'es-16', level: 4, text: 'Modo cámara lenta: durante diez minutos, todo gesto y beso debe ir a la mitad de velocidad.', tip: 'La lentitud convierte cada detalle en intensidad.' },
    ],
  },

  fr: {
    lang: 'fr',
    nativeName: 'Français',
    flag: '🇫🇷',
    badge: '18+ · Deux téléphones · Personne ne voit vos « non »',
    h1: 'YesYes — Le jeu secret des envies pour couples',
    lead: 'Répondez chacun sur votre téléphone à ce qui vous tente ce soir. Seuls vos « oui » partagés composent votre deck — tendre, sensuel et sans jamais gêner.',
    ctaRoom: 'Lancer la salle à 2 téléphones →',
    ctaDeck: 'Essayer le mini-deck',
    trustItems: [
      'Aucune inscription requise',
      'Seuls les matchs mutuels s’affichent',
      'Conforme RGPD · Cookies sur accord',
    ],
    howTitle: 'Comment se déroule une soirée YesYes',
    howSub: 'Prêt en 30 secondes — sur votre canapé, en week-end romantique ou à l’hôtel.',
    steps: [
      {
        title: '1. Ouvrez une salle sur deux téléphones',
        body: 'Partagez le lien ou le QR code avec votre partenaire. Chacun garde son écran privé.',
      },
      {
        title: '2. Choisissez en secret « Oui », « Peut-être » ou « Non »',
        body: 'Zéro pression : tout ce qui n’est pas réciproque reste définitivement confidentiel.',
      },
      {
        title: '3. Tirez vos cartes communes',
        body: 'Vos envies partagées forment un deck sur mesure, du plus doux au plus audacieux.',
      },
    ],
    deckTitle: 'Échantillon secret des envies (16 cartes)',
    deckSub: 'Découvrez l’esprit de YesYes ici même : filtrez par intensité ou explorez les 4 niveaux.',
    levelLabels: {
      1: '1 · Tendre',
      2: '2 · Chaleureux',
      3: '3 · Intense',
      4: '4 · Audacieux',
    },
    allLevelsLabel: 'Tous les niveaux',
    voteYes: '♥ Oui, j’adore',
    voteMaybe: '✦ Peut-être',
    voteNo: '× Pas ce soir',
    progressLabel: (done, total, yesCount) =>
      `Vues : ${done} / ${total} · Vos « oui » secrets : ${yesCount}`,
    simulateMatchBtn: 'Voir nos matchs communs',
    resetDeckBtn: 'Mélanger à nouveau',
    matchTitle: 'Vos envies partagées',
    matchSub: 'Voici l’écran que vous découvrez ensemble après le questionnaire : uniquement vos accords.',
    matchUnlockedNote: 'Accès complet activé — les 4 niveaux et decks thématiques sont débloqués.',
    lockedCardHint: 'Débloquez les autres matchs dans le deck complet',
    paywallTitle: 'Le deck complet pour votre soirée',
    paywallSub: 'Paiement unique, sans abonnement — actif immédiatement sur les deux téléphones.',
    eveningPrice: '€4.99',
    eveningLabel: 'Pass Soirée · 7 jours',
    foreverPrice: '€9.99',
    foreverLabel: 'À vie · tous les decks',
    codePlaceholder: 'Code d’accès (ex. YESYES2027)',
    codeBtn: 'Valider',
    codeHint: 'Code démo à tester : YESYES2027',
    codeOk: 'Code validé ! Tous les niveaux et cartes bonus sont débloqués.',
    codeErr: 'Code non reconnu. Essayez YESYES2027.',
    guidesTitle: 'Guides & idées de soirées en français',
    guidesAllLink: 'Voir les 20 guides →',
    relatedGuideSlugs: ['jeux-de-couple-a-la-maison', 'idees-soiree-romantique-en-couple'],
    cards: [
      { id: 'fr-1', level: 1, text: 'Regardez-vous dans les yeux pendant une minute en silence, mains dans les mains.', tip: 'Lumière tamisée et téléphones posés loin — l’émotion monte vite.' },
      { id: 'fr-2', level: 1, text: 'Partage trois petits moments de cette semaine où ton ou ta partenaire t’a particulièrement séduit(e).', tip: 'Les détails sincères touchent bien plus que les grands discours.' },
      { id: 'fr-3', level: 1, text: 'Un massage lent de cinq minutes de la nuque et des épaules, sans prononcer un mot.', tip: 'Ajoutez une playlist douce pour une ambiance spa à la maison.' },
      { id: 'fr-4', level: 1, text: 'Lancez une chanson lente et dansez tout près l’un de l’autre au milieu du salon.', tip: 'Pieds nus, comme un soir de vacances.' },
      { id: 'fr-5', level: 2, text: 'Bande les yeux de ton ou ta partenaire pendant deux minutes et effleure doucement son visage et son cou.', tip: 'Alterne bout des doigts et souffle chaud.' },
      { id: 'fr-6', level: 2, text: 'Murmure à son oreille ce dont tu as le plus envie ce soir.', tip: 'Prends le temps de respirer entre chaque mot.' },
      { id: 'fr-7', level: 2, text: 'Trois baisers lents sur trois endroits inattendus — ailleurs que sur les lèvres.', tip: 'Clavicule, poignet, nuque : laisse la surprise agir.' },
      { id: 'fr-8', level: 2, text: 'Confie une idée d’escapade ou une fantaisie élégante que tu aimerais vivre à deux.', tip: 'La complicité commence dès qu’on ose la raconter.' },
      { id: 'fr-9', level: 3, text: 'Guide les mains de ton ou ta partenaire exactement là où tu souhaites être caressé(e) ce soir.', tip: 'Pas besoin de parler : le geste dit tout.' },
      { id: 'fr-10', level: 3, text: 'Une minute de baisers lents et profonds — le premier qui s’arrête exauce un souhait de l’autre.', tip: 'Laissez le rythme ralentir naturellement.' },
      { id: 'fr-11', level: 3, text: 'Choisis un vêtement que ton ou ta partenaire peut retirer lentement, au rythme de la musique.', tip: 'Garder le regard intensifie immédiatement la scène.' },
      { id: 'fr-12', level: 3, text: 'Cinq minutes de lâcher-prise : l’un se détend complètement pendant que l’autre mène la danse.', tip: 'Inversez ensuite les rôles pour cinq nouvelles minutes.' },
      { id: 'fr-13', level: 4, text: 'Changement de décor : poursuivez le prochain quart d’heure dans une pièce inhabituelle de la maison.', tip: 'Un autre cadre réveille tout de suite la curiosité.' },
      { id: 'fr-14', level: 4, text: 'Bon secret de minuit : chacun écrit une envie particulière à réaliser avant la fin de la nuit.', tip: 'Uniquement ce qui vous met tous les deux en confiance.' },
      { id: 'fr-15', level: 4, text: 'Rejouez une première rencontre au bar d’un hôtel chic : prénoms inventés, un verre et jeu de séduction.', tip: 'Quelques minutes de rôle suffisent pour rallumer l’étincelle.' },
      { id: 'fr-16', level: 4, text: 'Mode ralenti : pendant dix minutes, chaque geste et chaque baiser se fait deux fois plus lentement.', tip: 'La lenteur décuple chaque sensation.' },
    ],
  },

  pl: {
    lang: 'pl',
    nativeName: 'Polski',
    flag: '🇵🇱',
    badge: '18+ · Dwa telefony · Nikt nie widzi Twoich „nie”',
    h1: 'YesYes — Sekretna gra pragnień dla par',
    lead: 'Zaznaczcie osobno na swoich telefonach, na co macie dziś ochotę. Do wspólnej talii trafia wyłącznie to, na co oboje powiedzieliście „tak” — zmysłowo, delikatnie i bez skrępowania.',
    ctaRoom: 'Otwórz pokój na 2 telefony →',
    ctaDeck: 'Wypróbuj mini-talię',
    trustItems: [
      'Bez rejestracji i aplikacji',
      'Widzicie wyłącznie wspólne dopasowania',
      'Zgodność z RODO · Cookies Opt-In',
    ],
    howTitle: 'Jak wygląda wieczór z YesYes',
    howSub: 'Gotowe w 30 sekund — na kanapie w domu, na wyjeździe lub w butikowym hotelu.',
    steps: [
      {
        title: '1. Otwórzcie pokój na dwóch telefonach',
        body: 'Wyślij link albo pokaż kod QR partnerowi. Każde z Was widzi wyłącznie swój ekran.',
      },
      {
        title: '2. W tajemnicy wybierzcie „Tak”, „Może” lub „Nie”',
        body: 'Zero presji i wstydu — karty bez wzajemnego „tak” znikają bez śladu.',
      },
      {
        title: '3. Grajcie talią z Waszych dopasowań',
        body: 'Ze wspólnych odpowiedzi powstaje wyjątkowy zestaw kart — od czułych po śmiałe.',
      },
    ],
    deckTitle: 'Sekretny próbnik pragnień (16 kart)',
    deckSub: 'Poczuj klimat YesYes od razu tutaj — wybierz poziom lub przejdź wszystkie 4 stopnie bliskości.',
    levelLabels: {
      1: '1 · Czułe',
      2: '2 · Ciepłe',
      3: '3 · Gorące',
      4: '4 · Śmiałe',
    },
    allLevelsLabel: 'Wszystkie poziomy',
    voteYes: '♥ Tak, chcę',
    voteMaybe: '✦ Może',
    voteNo: '× Dziś nie',
    progressLabel: (done, total, yesCount) =>
      `Sprawdzone: ${done} / ${total} · Twoje sekretne „tak”: ${yesCount}`,
    simulateMatchBtn: 'Pokaż wspólne dopasowania',
    resetDeckBtn: 'Potasuj ponownie',
    matchTitle: 'Wasze wspólne dopasowania',
    matchSub: 'Tak wygląda ekran wyników po tajnej ankiecie — wyłącznie wzajemne pragnienia.',
    matchUnlockedNote: 'Pełny dostęp aktywny — wszystkie 4 poziomy i talie tematyczne są odblokowane.',
    lockedCardHint: 'Odblokuj pozostałe dopasowania w pełnej talii',
    paywallTitle: 'Pełna talia na Wasz wieczór',
    paywallSub: 'Jednorazowa płatność bez subskrypcji — działa od razu na obu telefonach.',
    eveningPrice: '19 zł',
    eveningLabel: 'Karnet Wieczór · 7 dni',
    foreverPrice: '39 zł',
    foreverLabel: 'Na zawsze · wszystkie talie',
    codePlaceholder: 'Kod dostępu (np. YESYES2027)',
    codeBtn: 'Aktywuj',
    codeHint: 'Kod testowy: YESYES2027',
    codeOk: 'Kod przyjęty! Wszystkie poziomy i talie specjalne zostały odblokowane.',
    codeErr: 'Nie rozpoznano kodu. Wypróbuj YESYES2027.',
    guidesTitle: 'Poradniki i pomysły dla par po polsku',
    guidesAllLink: 'Zobacz wszystkie 20 poradników →',
    relatedGuideSlugs: ['gry-dla-par-w-domu', 'pomysly-na-romantyczny-wieczor-we-dwoje'],
    cards: [
      { id: 'pl-1', level: 1, text: 'Patrzcie sobie w oczy w ciszy przez pełną minutę, trzymając się za obie dłonie.', tip: 'Przygaszone światło i telefony poza zasięgiem robią ogromną różnicę.' },
      { id: 'pl-2', level: 1, text: 'Powiedz partnerowi o trzech drobnych chwilach z tego tygodnia, w których wydał Ci się szczególnie pociągający.', tip: 'Konkretne wspomnienia działają mocniej niż ogólne komplementy.' },
      { id: 'pl-3', level: 1, text: 'Powolny, pięciominutowy masaż karku i ramion w całkowitej ciszy.', tip: 'Spokojna muzyka w tle zamieni salon w prywatne spa.' },
      { id: 'pl-4', level: 1, text: 'Włączcie ulubioną wolną piosenkę i zatańczcie blisko siebie w środku pokoju.', tip: 'Boso i bez żadnego pośpiechu.' },
      { id: 'pl-5', level: 2, text: 'Zasłoń partnerowi oczy na dwie minuty i delikatnie dotykaj jego twarzy, szyi oraz nadgarstków.', tip: 'Łącz muskanie opuszkami palców z ciepłym oddechem.' },
      { id: 'pl-6', level: 2, text: 'Wyszeptaj partnerowi do ucha, na co najbardziej czekasz dzisiejszego wieczoru.', tip: 'Mów powoli — napięcie budują krótkie pauzy.' },
      { id: 'pl-7', level: 2, text: 'Trzy powolne pocałunki w trzy nieoczywiste miejsca — inne niż usta.', tip: 'Obojczyk, nadgarstek, kark — zaskocz bez zapowiedzi.' },
      { id: 'pl-8', level: 2, text: 'Podziel się elegancką fantazją albo miejscem, w którym marzysz spędzić z partnerem noc tylko we dwoje.', tip: 'Szczerość od razu buduje bliskość.' },
      { id: 'pl-9', level: 3, text: 'Poprowadź dłonie partnera dokładnie tam, gdzie dziś najbardziej chcesz poczuć jego dotyk.', tip: 'Bez zbędnych słów — pozwól, by gesty mówiły za Ciebie.' },
      { id: 'pl-10', level: 3, text: 'Minuta powolnych, głębokich pocałunków — kto pierwszy przerwie, spełnia życzenie drugiej osoby.', tip: 'Zwolnijcie oddech i dajcie sobie czas.' },
      { id: 'pl-11', level: 3, text: 'Wskaż jedną część garderoby, którą partner może powoli zdjąć w rytmie muzyki.', tip: 'Utrzymujcie kontakt wzrokowy przez cały czas.' },
      { id: 'pl-12', level: 3, text: 'Pięć minut pełnego relaksu: jedna osoba opiera się wygodnie, a druga przejmuje całą inicjatywę.', tip: 'Po pięciu minutach zamieńcie się rolami.' },
      { id: 'pl-13', level: 4, text: 'Zmiana scenerii: przenieście najbliższy kwadrans w miejsce w domu, gdzie rzadko bywacie tylko we dwoje.', tip: 'Nowe otoczenie natychmiast budzi świeżą energię.' },
      { id: 'pl-14', level: 4, text: 'Sekretny kupon na dzisiejszą noc: każde z Was zapisuje jedno życzenie do spełnienia jeszcze przed snem.', tip: 'Zawsze w pełnym komforcie i wzajemnym zaufaniu.' },
      { id: 'pl-15', level: 4, text: 'Odegrajcie krótkie spotkanie w hotelowym barze — jakbyście dopiero dziś poznali się i zaczęli flirt.', tip: 'Wymyślone imiona, ulubiony napój i zupełnie nowa iskra.' },
      { id: 'pl-16', level: 4, text: 'Tryb slow motion: przez dziesięć minut każdy gest, dotyk i pocałunek wykonujecie dwa razy wolniej niż zwykle.', tip: 'Zwolnienie tempa potęguje każde wrażenie.' },
    ],
  },
};
