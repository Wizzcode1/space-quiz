import type { Question } from '../../../questions/question.model';

export const BATCH_005_KADET_2_QUESTIONS: readonly Question[] = [
  {
    id: 'C80',
    kind: 'choice',
    category: 'solar-system',
    difficulty: 1,
    prompt:
      'Sonda New Horizons sfotografowała w 2015 roku na Plutonie ogromny jasny obszar lodu. Jaki zaskakujący kształt ma ta słynna lodowa kraina?',
    options: [
      'Uśmiechniętej buźki',
      'Serca',
      'Idealnego kwadratu',
      'Pięcioramiennej gwiazdy',
    ],
    correctIndex: 1,
    explanation:
      'Na zdjęciach z sondy New Horizons widać na Plutonie wielki jasny obszar w kształcie serca. Jego część tworzy rozległy lodowiec z zamarzniętego azotu, nazwany Sputnik Planitia na cześć pierwszego sztucznego satelity Ziemi.',
    source: 'https://science.nasa.gov/mission/new-horizons/',
    showcase: {
      id: 'pluto-heart',
      name: 'Pluton',
      kind: 'planet',
      radiusKm: 1_188,
      color: '#d9c1a3',
    },
  },
  {
    id: 'C81',
    kind: 'choice',
    category: 'solar-system',
    difficulty: 1,
    prompt:
      'Łazik Curiosity sfotografował zachód Słońca na Czerwonej Planecie. Jaki kolor ma niebo wokół zachodzącego Słońca na Marsie?',
    options: [
      'Ognistoczerwony, jak podczas zachodów na Ziemi',
      'Całkowicie czarny, bo powietrze jest tam bardzo rzadkie',
      'Niebieskawy',
      'Jaskrawozielony',
    ],
    correctIndex: 2,
    explanation:
      'Drobny pył w marsjańskiej atmosferze przepuszcza niebieskie światło lepiej niż inne barwy, dlatego wokół zachodzącego Słońca niebo robi się niebieskawe. To odwrotnie niż na Ziemi, gdzie zachody Słońca bywają pomarańczowe i czerwone.',
    source: 'https://science.nasa.gov/resource/sunset-in-mars-gale-crater/',
    showcase: {
      id: 'mars-sunset',
      name: 'Mars',
      kind: 'planet',
      radiusKm: 3_390,
      color: '#c45b3b',
    },
  },
  {
    id: 'C82',
    kind: 'choice',
    category: 'solar-system',
    difficulty: 1,
    prompt:
      'Na której planecie Układu Słonecznego wieją najsilniejsze wiatry, pędzące z prędkością ponad 2000 km/h?',
    options: ['Na Jowiszu', 'Na Wenus', 'Na Ziemi', 'Na Neptunie'],
    correctIndex: 3,
    explanation:
      'Najsilniejsze wiatry w Układzie Słonecznym wieją na Neptunie i przeganiają chmury z zamarzniętego metanu z prędkością ponad 2000 km/h. To zaskakujące, bo Neptun jest najdalszą planetą i dostaje od Słońca bardzo mało energii.',
    source: 'https://science.nasa.gov/neptune/neptune-facts/',
    showcase: {
      id: 'neptune-winds',
      name: 'Neptun',
      kind: 'planet',
      radiusKm: 24_622,
      color: '#3f6ad8',
    },
  },
  {
    id: 'C83',
    kind: 'choice',
    category: 'solar-system',
    difficulty: 1,
    prompt:
      'Merkury krąży najbliżej Słońca, a w dzień jego skały nagrzewają się do 430°C. Co prawdopodobnie kryje się na dnie głębokich kraterów przy jego biegunach?',
    options: [
      'Lód wodny w miejscach, do których nigdy nie dociera światło Słońca',
      'Jeziora płynnej lawy',
      'Gorące źródła z wrzącą wodą',
      'Nic, bo wszystko tam dawno wyparowało',
    ],
    correctIndex: 0,
    explanation:
      'Dno niektórych kraterów przy biegunach Merkurego leży w wiecznym cieniu, do którego światło Słońca nigdy nie dociera. Jest tam tak zimno, że według NASA może się w nich przechowywać lód wodny, choć na oświetlonych równinach panuje straszliwy upał.',
    source: 'https://science.nasa.gov/mercury/facts/',
    showcase: {
      id: 'mercury-ice',
      name: 'Merkury',
      kind: 'planet',
      radiusKm: 2_440,
      color: '#9c968e',
    },
  },
  {
    id: 'C84',
    kind: 'choice',
    category: 'stars',
    difficulty: 1,
    prompt: 'Jaką część masy całego Układu Słonecznego stanowi samo Słońce?',
    options: [
      'Mniej więcej połowę',
      'Około trzech czwartych',
      'Ponad 99%',
      'Około jednej dziesiątej',
    ],
    correctIndex: 2,
    explanation:
      'Słońce zawiera aż 99,8% masy całego Układu Słonecznego. Wszystkie planety, księżyce, planetoidy i komety razem wzięte to zaledwie mniej niż dwie dziesiąte procenta.',
    source: 'https://science.nasa.gov/sun/facts/',
    showcase: {
      id: 'sun-mass',
      name: 'Słońce',
      kind: 'star',
      radiusKm: 696_340,
      color: '#ffe8a3',
    },
  },
  {
    id: 'C85',
    kind: 'choice',
    category: 'stars',
    difficulty: 1,
    prompt:
      'Betelgeza to czerwony nadolbrzym w gwiazdozbiorze Oriona. Dokąd sięgałaby jej powierzchnia, gdyby postawić ją w miejscu Słońca?',
    options: [
      'Dalej niż orbita Jowisza',
      'Tylko do orbity Merkurego',
      'Mniej więcej do orbity Ziemi',
      'Nigdzie dalej, bo Betelgeza jest mniejsza od Słońca',
    ],
    correctIndex: 0,
    explanation:
      'Betelgeza jest tak ogromna, że w miejscu Słońca jej powierzchnia wychodziłaby poza orbitę Jowisza. Wewnątrz tej jednej gwiazdy zmieściłyby się wtedy orbity Merkurego, Wenus, Ziemi, Marsa i całego pasa planetoid.',
    source:
      'https://science.nasa.gov/missions/hubble/hubble-sees-red-supergiant-star-betelgeuse-slowly-recovering-after-blowing-its-top/',
    showcase: {
      id: 'betelgeuse-size',
      name: 'Betelgeza',
      kind: 'star',
      color: '#e36c45',
    },
  },
  {
    id: 'C86',
    kind: 'choice',
    category: 'galaxies-cosmology',
    difficulty: 1,
    prompt:
      'Galaktykę Andromedy można w ciemną noc zobaczyć gołym okiem jako małą mglistą plamkę. Kiedy wyruszyło z niej światło, które właśnie wpada do Twojego oka?',
    options: [
      'Około 8 minut temu',
      'Około 2500 lat temu',
      'Dokładnie w chwili, gdy na nią spojrzałeś',
      'Około 2,5 miliona lat temu',
    ],
    correctIndex: 3,
    explanation:
      'Galaktyka Andromedy leży około 2,5 miliona lat świetlnych od nas, więc jej światło leci do Ziemi aż 2,5 miliona lat. Patrząc na nią, widzisz galaktykę taką, jaka była w bardzo dalekiej przeszłości, a nie dzisiaj.',
    source:
      'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-31/',
    showcase: {
      id: 'andromeda-light',
      name: 'Galaktyka Andromedy',
      kind: 'galaxy',
      radiusKm: 5e17,
      color: '#c9d4ff',
    },
  },
  {
    id: 'C87',
    kind: 'choice',
    category: 'galaxies-cosmology',
    difficulty: 1,
    prompt:
      'Pierwsze głębokie zdjęcie Teleskopu Jamesa Webba pokazało tysiące galaktyk naraz. Jak duży kawałek nieba zajmuje to zdjęcie?',
    options: [
      'Tyle, co ziarnko piasku trzymane na wyciągnięcie ręki',
      'Całe nocne niebo nad Polską',
      'Mniej więcej tyle, co cały gwiazdozbiór Wielkiej Niedźwiedzicy',
      'Tyle, co dwie tarcze Księżyca w pełni',
    ],
    correctIndex: 0,
    explanation:
      'Według NASA zdjęcie Webba obejmuje skrawek nieba wielkości ziarnka piasku trzymanego na wyciągnięcie ręki. Mimo to roi się na nim od tysięcy galaktyk, co pokazuje, jak niewyobrażalnie wielki jest Wszechświat.',
    source:
      'https://www.nasa.gov/image-article/nasas-webb-delivers-deepest-infrared-image-of-universe-yet/',
  },
  {
    id: 'C88',
    kind: 'choice',
    category: 'galaxies-cosmology',
    difficulty: 1,
    prompt:
      'Dlaczego Droga Mleczna wygląda na ciemnym niebie jak długi, mleczny pas światła, a nie jak okrągła spirala z obrazków?',
    options: [
      'Bo to smuga gazu wydmuchiwana przez Słońce',
      'Bo patrzymy na płaski dysk naszej Galaktyki od środka, z jego wnętrza',
      'Bo to bardzo długi warkocz ogromnej komety',
      'Bo to światło Księżyca odbite od wysokich chmur',
    ],
    correctIndex: 1,
    explanation:
      'Droga Mleczna to płaski dysk gwiazd, a Słońce i Ziemia leżą wewnątrz tego dysku. Patrząc wzdłuż niego z boku, widzimy niezliczone odległe gwiazdy zlewające się w mleczny pas przecinający całe niebo.',
    source: 'https://science.nasa.gov/universe/galaxies/',
    showcase: {
      id: 'milky-way-band',
      name: 'Droga Mleczna',
      kind: 'galaxy',
      radiusKm: 5e17,
      color: '#a8c0f0',
    },
  },
  {
    id: 'C89',
    kind: 'choice',
    category: 'black-holes',
    difficulty: 1,
    prompt:
      'Gdyby całą Ziemię ścisnąć tak mocno, żeby zamieniła się w czarną dziurę, jak duża byłaby ta czarna dziura?',
    options: [
      'Jak boisko piłkarskie',
      'Jak Księżyc',
      'Jak szklana kulka do gry, czyli niecałe 2 cm średnicy',
      'Jak autobus szkolny',
    ],
    correctIndex: 2,
    explanation:
      'Według NASA całą masę Ziemi trzeba by ścisnąć do kulki o promieniu zaledwie 9 milimetrów, aby nawet światło nie mogło z niej uciec. Czarna dziura o masie naszej planety miałaby więc rozmiar szklanej kulki do gry.',
    source: 'https://imagine.gsfc.nasa.gov/science/objects/black_holes1.html',
    showcase: {
      id: 'earth-black-hole',
      name: 'Ziemia ściśnięta w czarną dziurę',
      kind: 'black-hole',
      radiusKm: 0.009,
      color: '#e9863a',
    },
  },
  {
    id: 'C90',
    kind: 'choice',
    category: 'black-holes',
    difficulty: 1,
    prompt:
      'W samym środku naszej Galaktyki czai się supermasywna czarna dziura Sagittarius A*. Czy może ona wciągnąć Ziemię?',
    options: [
      'Tak, Ziemia już do niej spada i wpadnie za kilka lat',
      'Tak, ale tylko podczas zaćmień Słońca',
      'Nie, bo czarne dziury przyciągają wyłącznie inne czarne dziury',
      'Nie, bo leży około 27 000 lat świetlnych od nas, a Słońce spokojnie krąży wokół centrum Galaktyki',
    ],
    correctIndex: 3,
    explanation:
      'Sagittarius A* leży około 27 000 lat świetlnych od Ziemi, tak daleko, że na niebie wydaje się mniejsza niż pączek położony na Księżycu. Słońce razem z Ziemią okrąża centrum Galaktyki tak, jak Ziemia okrąża Słońce, i wcale nie spada do środka.',
    source: 'https://www.eso.org/public/news/eso2208-eht-mw/',
    showcase: {
      id: 'sgr-a-safe',
      name: 'Sagittarius A*',
      kind: 'black-hole',
      radiusKm: 12_000_000,
      color: '#e9863a',
    },
  },
  {
    id: 'C91',
    kind: 'choice',
    category: 'exploration',
    difficulty: 1,
    prompt: 'Co dzieje się ze wzrostem astronautów po kilku dniach w stanie nieważkości?',
    options: [
      'Kurczą się o kilka centymetrów, bo ściska ich skafander',
      'Stają się wyżsi, nawet o około 3% swojego wzrostu',
      'Ich wzrost w ogóle się nie zmienia',
      'Rosną tylko podczas snu, a rano wracają do normy',
    ],
    correctIndex: 1,
    explanation:
      'W nieważkości grawitacja nie ściska kręgosłupa, więc astronauci rosną średnio o około 3% w ciągu pierwszych kilku dni lotu. Astronautka NASA Kate Rubins urosła w kosmosie ze 171 do około 174 cm, a po powrocie na Ziemię astronauci szybko wracają do dawnego wzrostu.',
    source: 'https://www.nasa.gov/wp-content/uploads/2018/05/whatisyourspaceheight.pdf',
  },
  {
    id: 'C92',
    kind: 'choice',
    category: 'exploration',
    difficulty: 1,
    prompt:
      'Skąd astronauci na Międzynarodowej Stacji Kosmicznej biorą większość wody do picia?',
    options: [
      'Z odzyskanej wilgoci z oddechu i potu, a nawet z moczu, dokładnie oczyszczonych',
      'Z lodu przywożonego z Ziemi w każdym tygodniu',
      'Z chmur, przez które przelatuje stacja',
      'Z ogromnych zbiorników napełnionych raz na zawsze przed startem stacji',
    ],
    correctIndex: 0,
    explanation:
      'System podtrzymywania życia na stacji odzyskuje wodę z wilgoci z oddechu i potu załogi, a także z moczu. Dzięki temu aż 98% wody krąży w obiegu, a po oczyszczeniu jest ona czystsza niż woda pitna z wielu ziemskich wodociągów.',
    source:
      'https://www.nasa.gov/missions/station/iss-research/nasa-achieves-water-recovery-milestone-on-international-space-station/',
    showcase: {
      id: 'iss-water',
      name: 'ISS',
      kind: 'spacecraft',
      radiusKm: 0.05,
      color: '#d9e2ec',
    },
  },
  {
    id: 'C93',
    kind: 'choice',
    category: 'exploration',
    difficulty: 1,
    prompt:
      'Sondy Voyager 1 i Voyager 2 niosą w kosmos złotą płytę z wiadomością dla ewentualnych obcych. Co na niej nagrano?',
    options: [
      'Mapę z drogą prosto do Ziemi i nic więcej',
      'Wyłącznie instrukcję obsługi sondy',
      'Dźwięki Ziemi, muzykę z wielu kultur i powitania w 55 językach',
      'Nagrania dźwięków z innych planet',
    ],
    correctIndex: 2,
    explanation:
      'Złota płyta Voyagera zawiera zdjęcia oraz odgłosy przyrody, takie jak grzmoty i śpiew ptaków. Są na niej także utwory muzyczne z różnych kultur i epok oraz powitania wypowiedziane w 55 językach.',
    source: 'https://science.nasa.gov/mission/voyager/voyager-golden-record-overview/',
    showcase: {
      id: 'voyager-golden-record',
      name: 'Voyager',
      kind: 'probe',
      radiusKm: 0.002,
      color: '#d7d1bd',
    },
  },
  {
    id: 'C94',
    kind: 'choice',
    category: 'earth-moon',
    difficulty: 1,
    prompt:
      'Niewidoczną z Ziemi stronę Księżyca nazywa się czasem „ciemną stroną”. Czy naprawdę panuje tam wieczna ciemność?',
    options: [
      'Tak, Słońce nigdy jej nie oświetla',
      'Tak, bo zawsze zasłania ją cień Ziemi',
      'Nie, bo świeci własnym światłem jak gwiazda',
      'Nie, Słońce oświetla ją tak samo jak stronę widoczną, a podczas nowiu ma pełny dzień',
    ],
    correctIndex: 3,
    explanation:
      'Druga strona Księżyca jest niewidoczna z Ziemi, ale Słońce oświetla ją tak samo jak stronę zwróconą ku nam. Gdy widzimy nów, czyli ciemny Księżyc, jego druga strona jest akurat w pełni oświetlona przez Słońce.',
    source: 'https://science.nasa.gov/moon/facts/',
    showcase: {
      id: 'moon-far-side',
      name: 'Księżyc',
      kind: 'moon',
      radiusKm: 1_737,
      color: '#b8bec6',
    },
  },
  {
    id: 'C95',
    kind: 'choice',
    category: 'earth-moon',
    difficulty: 1,
    prompt: 'Jak zmienia się temperatura przy równiku Księżyca między dniem a nocą?',
    options: [
      'Prawie wcale, przez cały czas jest tam około 20°C',
      'Od ponad 120°C w dzień do około -130°C w nocy',
      'Od 0°C w dzień do -10°C w nocy',
      'W dzień i w nocy panuje tam taki sam mróz',
    ],
    correctIndex: 1,
    explanation:
      'Księżyc prawie nie ma atmosfery, która jak koc chroniłaby powierzchnię przed upałem i mrozem. Dlatego przy jego równiku w dzień jest ponad 120°C, a po zachodzie Słońca temperatura spada do około -133°C.',
    source: 'https://science.nasa.gov/moon/weather-on-the-moon/',
    showcase: {
      id: 'moon-temperature',
      name: 'Księżyc',
      kind: 'moon',
      radiusKm: 1_737,
      color: '#b8bec6',
    },
  },
  {
    id: 'W47',
    kind: 'what-if',
    category: 'solar-system',
    difficulty: 1,
    prompt:
      'Kometa Halleya przeleciała blisko Słońca w 1986 roku, rozwinęła świecący warkocz, a potem odleciała daleko, aż za orbitę Neptuna. Co stanie się z nią dalej?',
    explanation:
      'Kometa Halleya krąży wokół Słońca po bardzo wydłużonej orbicie i wraca w jego pobliże średnio co 76 lat. Ostatnio widzieliśmy ją w 1986 roku, a następny raz pojawi się na naszym niebie w 2061 roku.',
    source: 'https://science.nasa.gov/solar-system/comets/1p-halley/',
    scenario: 'flyby',
    params: { variant: 'comet' },
    options: [
      'Zniknie na zawsze w odległym kosmosie',
      'Wróci w okolice Słońca mniej więcej co 76 lat, najbliżej w 2061 roku',
      'Przy następnym przelocie spadnie prosto na Słońce',
      'Zatrzyma się za Neptunem i zamieni w nową planetę',
    ],
    correctIndex: 1,
    theory:
      'Komety to bryły lodu, pyłu i skał, które krążą wokół Słońca po wydłużonych orbitach przypominających rozciągnięte jajko. Gdy kometa zbliża się do Słońca, jej lód paruje i tworzy świecącą głowę oraz długi warkocz, a gdy się oddala, warkocz znika. Edmond Halley jako pierwszy obliczył, że jasne komety z lat 1531, 1607 i 1682 to ten sam powracający gość, i przewidział jego powrót w 1758 roku. Ludzie obserwują tę kometę od ponad 2000 lat, a jej okruchy co roku dają nam majowe i październikowe deszcze meteorów.',
  },
  {
    id: 'W48',
    kind: 'what-if',
    category: 'exploration',
    difficulty: 1,
    prompt:
      'W 1970 roku w drodze na Księżyc na statku Apollo 13 wybuchł zbiornik tlenu i lądowanie trzeba było odwołać. Jak najbezpieczniej sprowadzono astronautów na Ziemię?',
    explanation:
      'Kontrola lotów zdecydowała, że statek obleci Księżyc po tak zwanej trajektorii swobodnego powrotu. Grawitacja Księżyca zawróciła Apollo 13 w stronę Ziemi, a astronauci bezpiecznie wrócili do domu.',
    source: 'https://www.nasa.gov/history/houston-weve-had-a-problem/',
    scenario: 'flyby',
    // Szary glob (kolor Merkurego) najlepiej oddaje Księżyc, którego brak na liście `primary`.
    params: { variant: 'gravity-assist', primary: 'mercury' },
    options: [
      'Okrążyli Księżyc, a jego grawitacja zawróciła statek w stronę Ziemi',
      'Zawrócili w miejscu, hamując silnikami jak samochód',
      'Wylądowali na Księżycu i czekali tam na ratunek',
      'Krążyli wokół Księżyca, aż przyleciała po nich druga rakieta',
    ],
    correctIndex: 0,
    theory:
      'Zawrócenie statku pędzącego w kosmosie wymagałoby ogromnej ilości paliwa i sprawnych silników, a uszkodzony Apollo 13 nie miał ani jednego, ani drugiego. Astronauci przenieśli się do lądownika księżycowego, który posłużył im jak szalupa ratunkowa. Krótkie odpalenie jego silnika ustawiło statek na kursie, na którym grawitacja Księżyca sama zawinęła go jak procą i skierowała z powrotem ku Ziemi. Przez kilka dni trzech astronautów oszczędzało prąd, wodę i tlen, aż szczęśliwie wodowało na oceanie.',
  },
  {
    id: 'W49',
    kind: 'what-if',
    category: 'earth-moon',
    difficulty: 1,
    prompt:
      'Około 50 000 lat temu żelazny meteoryt o średnicy około 30 metrów, czyli dłuższy niż dwa autobusy ustawione jeden za drugim, uderzył w pustynię w dzisiejszej Arizonie. Co po sobie zostawił?',
    explanation:
      'Uderzenie wybiło Meteor Crater, czyli krater o średnicy około 1,2 km i głębokości 180 metrów. Choć sam meteoryt miał tylko około 30 metrów, pędził z prędkością od 12 do 20 km na sekundę i wyzwolił ogromną energię.',
    source:
      'https://www.usgs.gov/centers/astrogeology-science-center/science/meteor-crater-sample-collection',
    scenario: 'impact',
    params: { target: 'earth' },
    options: [
      'Mały dołek, w którym zmieściłby się jeden samochód',
      'Nic, bo meteoryt odbił się od ziemi jak piłka',
      'Krater o średnicy około 1,2 km i głębokości 180 metrów',
      'Wysoką górę z czystego żelaza',
    ],
    correctIndex: 2,
    theory:
      'Kosmiczne skały pędzą wiele razy szybciej niż pocisk z karabinu, więc nawet niewielki meteoryt niesie ogromną energię. W chwili uderzenia skała i grunt zostają zmiażdżone, a fala uderzeniowa wyrzuca materiał na wszystkie strony jak potężny wybuch. Dlatego krater jest dużo większy od meteorytu, który go wybił, a w Arizonie aż około 40 razy szerszy. Meteor Crater ma głębokość 180 metrów, więc schowałby się w nim wieżowiec mający około 60 pięter.',
  },
  {
    id: 'W50',
    kind: 'what-if',
    category: 'black-holes',
    difficulty: 1,
    prompt:
      'Około 1,3 miliarda lat temu dwie czarne dziury, 29 i 36 razy cięższe od Słońca, zderzyły się i połączyły w jedną. Co z tego zdarzenia dotarło do Ziemi 14 września 2015 roku?',
    explanation:
      'Zderzenie wysłało w kosmos fale grawitacyjne, czyli zmarszczki samej przestrzeni, które po 1,3 miliarda lat podróży dotarły do Ziemi. Detektory LIGO zarejestrowały je jako pierwsze w historii, a są tak czułe, że wyczuwają zmianę długości mniejszą niż jedna dziesięciotysięczna średnicy protonu.',
    source: 'https://www.ligo.caltech.edu/news/ligo20160211',
    scenario: 'binary-merger',
    params: { variant: 'bh-bh' },
    options: [
      'Niewidzialna fala, która minimalnie rozciągnęła i ścisnęła przestrzeń, wychwycona przez detektory LIGO',
      'Potężny błysk światła widoczny gołym okiem w dzień',
      'Deszcz meteorów z okruchami czarnych dziur',
      'Nic, bo z czarnych dziur nic nigdy nie wydostaje się na zewnątrz',
    ],
    correctIndex: 0,
    theory:
      'Bardzo masywne ciała zakrzywiają przestrzeń, a gdy szybko krążą wokół siebie, wysyłają w nią zmarszczki podobne do fal na stawie po wrzuceniu kamienia. Takie zmarszczki nazywamy falami grawitacyjnymi i przewidział je Albert Einstein w swojej teorii z 1915 roku. Fale z tego zderzenia biegły przez kosmos przez 1,3 miliarda lat, zanim dotarły do Ziemi. Ich wykrycie przez LIGO dokładnie 100 lat po przewidywaniach Einsteina otworzyło zupełnie nowe okno na Wszechświat.',
  },
  {
    id: 'W51',
    kind: 'what-if',
    category: 'stars',
    difficulty: 1,
    prompt:
      'Około 6500 lat świetlnych od Ziemi bardzo masywna gwiazda w gwiazdozbiorze Byka wyczerpała paliwo i wybuchła. Co zobaczyli ludzie w 1054 roku, gdy dotarło do nich światło tego wybuchu?',
    explanation:
      'W 1054 roku chińscy astronomowie zapisali pojawienie się „gwiazdy gościa”, którą przez prawie miesiąc było widać nawet na dziennym niebie. Była to supernowa, a jej szczątki widzimy dziś jako Mgławicę Kraba z szybko wirującą gwiazdą neutronową w środku.',
    source:
      'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-1/',
    scenario: 'stellar-collapse',
    params: { variant: 'core-collapse' },
    options: [
      'Nic, bo wybuchy gwiazd są dla ludzi całkowicie niewidoczne',
      'Drugie Słońce, które świeciło na niebie przez sto lat',
      'Deszcz gorących kamieni spadających na Ziemię',
      'Nową, bardzo jasną gwiazdę, widoczną przez prawie miesiąc nawet w dzień',
    ],
    correctIndex: 3,
    theory:
      'Gdy w jądrze bardzo masywnej gwiazdy kończy się paliwo, jądro gwałtownie się zapada, a zewnętrzne warstwy gwiazdy zostają wyrzucone w potężnym wybuchu supernowej. Przez kilka tygodni taka eksplozja świeci tak jasno, że widać ją z ogromnych odległości. Rozlatujące się szczątki tworzą kolorową mgławicę, a w jej środku zostaje maleńka, niesamowicie gęsta gwiazda neutronowa. Mgławicę Kraba można dziś wypatrzyć nawet przez niewielki teleskop.',
  },
  {
    id: 'W52',
    kind: 'what-if',
    category: 'galaxies-cosmology',
    difficulty: 1,
    prompt:
      'Około 10 miliardów lat temu młoda Droga Mleczna i inna duża galaktyka zbliżyły się do siebie i zaczęły się przenikać. Co się z nimi stało?',
    explanation:
      'Obie galaktyki połączyły się w jedną, a satelita Gaia odnalazł dziś w Drodze Mlecznej około 30 000 gwiazd przybysza, które krążą w przeciwną stronę niż większość pozostałych. Astronomowie nazwali tę połkniętą galaktykę Gaia-Enceladus.',
    source:
      'https://www.esa.int/Science_Exploration/Space_Science/Gaia/Galactic_ghosts_Gaia_uncovers_major_event_in_the_formation_of_the_Milky_Way',
    scenario: 'galaxy-merger',
    options: [
      'Odbiły się od siebie jak kule bilardowe i rozleciały',
      'Połączyły się w jedną większą galaktykę, a gwiazdy przybysza do dziś krążą w Drodze Mlecznej',
      'Obie w jednej chwili zamieniły się w jedną czarną dziurę',
      'Wszystkie ich gwiazdy pozderzały się ze sobą i zgasły',
    ],
    correctIndex: 1,
    theory:
      'Galaktyki przyciągają się grawitacją i czasem łączą ze sobą, podobnie jak dwie krople wody spływające po szybie. Podczas takiego zlewania gwiazdy prawie nigdy się nie zderzają, bo dzielą je ogromne odległości, ale ich drogi zostają wymieszane. Satelita Gaia mierzy położenia i ruchy ponad miliarda gwiazd, dzięki czemu można wypatrzyć te, które poruszają się inaczej niż reszta. Nasza Droga Mleczna urosła więc między innymi dlatego, że w przeszłości wchłaniała inne galaktyki.',
  },
  {
    id: 'W53',
    kind: 'what-if',
    category: 'exploration',
    difficulty: 1,
    prompt:
      'W 2009 roku NASA celowo rozbiła zużyty człon rakiety o dno wiecznie zacienionego krateru przy biegunie południowym Księżyca, a za nim przez wybitą chmurę przeleciała sonda LCROSS. Czego szukali naukowcy?',
    explanation:
      'Sonda LCROSS przeleciała przez chmurę wyrzuconą przez uderzenie około 4 minuty później i zbadała ją swoimi przyrządami. Okazało się, że w zacienionych kraterach Księżyca jest woda, miejscami w postaci niemal czystych kryształków lodu.',
    source: 'https://science.nasa.gov/mission/lcross/',
    scenario: 'impact',
    params: { target: 'moon', projectile: 'probe' },
    options: [
      'Złota i diamentów ukrytych pod powierzchnią',
      'Śladów dawnych księżycowych roślin',
      'Lodu wodnego, który przez miliardy lat leżał w ciemności',
      'Zagubionych części statków Apollo',
    ],
    correctIndex: 2,
    theory:
      'Przy biegunach Księżyca są kratery tak głębokie, że do ich dna światło Słońca nie dociera od miliardów lat. Panuje tam ogromny mróz, więc lód wodny może się tam przechowywać przez bardzo długi czas. Aby zajrzeć do takiego krateru, NASA uderzyła w niego ciężkim członem rakiety, który wyrzucił w górę pióropusz materiału niewidzianego dotąd w świetle Słońca. Lód na Księżycu jest bardzo cenny dla przyszłych wypraw, bo to zapasy, których nie trzeba wozić z Ziemi.',
  },
  {
    id: 'W54',
    kind: 'what-if',
    category: 'stars',
    difficulty: 1,
    prompt:
      'Podczas całkowitego zaćmienia Słońca w 1919 roku astronomowie sfotografowali gwiazdy widoczne tuż obok zasłoniętej tarczy Słońca. Co się okazało?',
    explanation:
      'Pomiary wypraw kierowanych przez Arthura Eddingtona pokazały, że grawitacja Słońca lekko zagina biegnące obok niego światło gwiazd. Potwierdziło to ogólną teorię względności Alberta Einsteina, która zastąpiła dawną teorię grawitacji Newtona.',
    source: 'https://sci.esa.int/web/observational-astronomy/-/13851-relativity-and-the-1919-eclipse',
    scenario: 'lensing',
    options: [
      'Gwiazdy przy Słońcu zgasły na czas zaćmienia',
      'Gwiazdy przyciągnięte przez Słońce zaczęły je okrążać',
      'Wszystkie gwiazdy na chwilę zmieniły kolor na zielony',
      'Światło gwiazd zakrzywiło się przy Słońcu, więc wydawały się lekko przesunięte',
    ],
    correctIndex: 3,
    theory:
      'Zwykle nie widzimy gwiazd w pobliżu Słońca, bo giną w jego blasku, dlatego naukowcy czekali na chwilę, gdy Księżyc całkowicie zasłoni tarczę Słońca. Podczas zaćmienia 29 maja 1919 roku sfotografowali gwiazdy i porównali ich położenia z pozycjami na zwykłym nocnym niebie. Gwiazdy przy brzegu Słońca były odrobinę przesunięte, bo ich światło skręciło, przechodząc obok ogromnej masy. To samo zjawisko, zwane soczewkowaniem grawitacyjnym, sprawia dziś, że ciężkie gromady galaktyk działają jak gigantyczne kosmiczne lupy.',
  },
  {
    id: 'W55',
    kind: 'what-if',
    category: 'earth-moon',
    difficulty: 1,
    prompt:
      'Astronauta na Księżycu upuszcza z wysokości ramion ciężki młotek. Jak szybko spada młotek w porównaniu z takim samym upadkiem na Ziemi?',
    explanation:
      'Grawitacja na powierzchni Księżyca to tylko jedna szósta ziemskiej, więc przedmioty nabierają tam prędkości dużo wolniej. Upadek z tej samej wysokości trwa na Księżycu mniej więcej dwa i pół raza dłużej niż na Ziemi.',
    source: 'https://science.nasa.gov/moon/facts/',
    scenario: 'drop-test',
    options: [
      'Szybciej, bo na Księżycu nie ma powietrza, które by go hamowało',
      'Wolniej, bo grawitacja Księżyca jest około 6 razy słabsza od ziemskiej',
      'Dokładnie tak samo jak na Ziemi',
      'Wcale nie spada, tylko unosi się w miejscu',
    ],
    correctIndex: 1,
    theory:
      'Księżyc ma znacznie mniejszą masę niż Ziemia, dlatego przyciąga wszystko około sześć razy słabiej. Przez to astronauci Apollo mogli wysoko skakać i wyglądali na filmach, jakby lekko podskakiwali po powierzchni. Młotek puszczony na Księżycu spada więc wolniej niż na Ziemi, choć nadal przyspiesza w drodze w dół. Ponieważ nie ma tam powietrza, ciężki młotek i lekkie piórko spadają w tym samym, spokojnym tempie i lądują razem.',
  },
  {
    id: 'W56',
    kind: 'what-if',
    category: 'solar-system',
    difficulty: 1,
    prompt:
      'Lądownik InSight stał na Marsie z bardzo czułym sejsmometrem, który wyczuwa drgania gruntu. Co zarejestrował, gdy kilkadziesiąt do kilkuset kilometrów dalej w powierzchnię Marsa uderzył kosmiczny kamień?',
    explanation:
      'Sejsmometr InSight wykrył drgania gruntu i fale dźwiękowe z czterech uderzeń meteoroidów oddalonych o 85 do 290 km. Sonda Mars Reconnaissance Orbiter odnalazła potem z orbity świeże kratery, a dźwięk uderzenia przypominał zabawne „blup”.',
    source: 'https://www.jpl.nasa.gov/news/nasas-insight-hears-its-first-meteoroid-impacts-on-mars',
    scenario: 'impact',
    // Rdzawobrązowa tarcza celu `asteroid` najwierniej oddaje kolor Marsa.
    params: { target: 'asteroid' },
    options: [
      'Drgania gruntu i dziwny dźwięk przypominający „blup”, a z orbity wypatrzono nowy krater',
      'Nic, bo grunt Marsa jest zamarznięty i nigdy nie drży',
      'Wielką falę oceanu, która dotarła do lądownika',
      'Tylko błysk światła, bo każdy kamień spala się w atmosferze Marsa',
    ],
    correctIndex: 0,
    theory:
      'Atmosfera Marsa ma zaledwie 1% grubości ziemskiej, dlatego więcej kosmicznych kamieni przelatuje przez nią, nie rozpadając się po drodze. Uderzenie wybija krater i wysyła przez grunt drgania, podobne do małego trzęsienia ziemi. Sejsmometr InSight był tak czuły, że wyczuwał drgania z odległości tysięcy kilometrów i zarejestrował ponad 1300 trzęsień Marsa. Dzięki niemu po raz pierwszy wykryto na Marsie drgania i fale dźwiękowe wywołane uderzeniem kosmicznej skały.',
  },
  {
    id: 'W57',
    kind: 'what-if',
    category: 'black-holes',
    difficulty: 1,
    prompt:
      'Supermasywna czarna dziura w galaktyce M87 jest otoczona jasnym, gorącym gazem. Co pokazało pierwsze zdjęcie takiej czarnej dziury, opublikowane w 2019 roku?',
    explanation:
      'Zdjęcie z Teleskopu Horyzontu Zdarzeń pokazało jasny pierścień otaczający ciemny obszar, nazywany cieniem czarnej dziury. Ten cień powstaje, bo potężna grawitacja zagina światło gorącego gazu, a część tego światła połyka horyzont zdarzeń.',
    source: 'https://www.eso.org/public/news/eso1907/',
    scenario: 'lensing',
    params: { lens: 'black-hole' },
    options: [
      'Czarną kulę z twardą, skalistą powierzchnią',
      'Jasną gwiazdę świecącą w samym środku',
      'Świecący pierścień z ciemnym cieniem w środku',
      'Lej podobny do wiru w wannie, widziany z boku',
    ],
    correctIndex: 2,
    theory:
      'Czarna dziura w galaktyce M87 jest 6,5 miliarda razy cięższa od Słońca i leży 55 milionów lat świetlnych od nas. Aby ją sfotografować, naukowcy połączyli osiem radioteleskopów rozsianych po całym świecie w jeden wirtualny teleskop wielkości Ziemi. Taki teleskop widzi tak ostro, że mógłby przeczytać gazetę w Nowym Jorku z kawiarni w Paryżu. Światło świecącego gazu zakrzywia się wokół czarnej dziury i tworzy pierścień, a w środku zostaje ciemny cień.',
  },
  {
    id: 'W58',
    kind: 'what-if',
    category: 'galaxies-cosmology',
    difficulty: 1,
    prompt:
      'Przestrzeń między galaktykami nieustannie się rozszerza, a światło z najdalszych galaktyk leci do nas przez miliardy lat. Co dzieje się po drodze z tym światłem?',
    explanation:
      'Gdy przestrzeń się rozszerza, fale światła biegnące przez nią także się rozciągają i stają się dłuższe. Dłuższe fale oznaczają barwę przesuniętą ku czerwieni, dlatego najdalsze galaktyki wyglądają na bardziej czerwone, niż są naprawdę.',
    source: 'https://science.nasa.gov/mission/webb/early-universe/',
    scenario: 'expansion',
    options: [
      'Robi się coraz bardziej niebieskie',
      'Zatrzymuje się w połowie drogi',
      'Nic się nie zmienia i dociera dokładnie takie, jakie wyruszyło',
      'Rozciąga się razem z przestrzenią i przesuwa w stronę czerwieni',
    ],
    correctIndex: 3,
    theory:
      'Wyobraź sobie falistą linię narysowaną na gumce recepturce: gdy rozciągasz gumkę, fale stają się coraz dłuższe. Tak samo dzieje się ze światłem podróżującym przez rozszerzający się Wszechświat, a astronomowie nazywają to przesunięciem ku czerwieni. Światło z najdalszych galaktyk jest tak rozciągnięte, że z widzialnego zamienia się w podczerwień, niewidoczną dla naszych oczu. Właśnie dlatego Teleskop Jamesa Webba obserwuje w podczerwieni, aby dostrzec najstarsze galaktyki.',
  },
  {
    id: 'W59',
    kind: 'what-if',
    category: 'earth-moon',
    difficulty: 1,
    prompt:
      'Podczas nowiu i pełni Słońce, Ziemia i Księżyc ustawiają się niemal w jednej linii. Co wtedy dzieje się z pływami oceanów?',
    explanation:
      'Gdy Słońce, Ziemia i Księżyc stoją w jednej linii, przyciąganie Słońca dodaje się do przyciągania Księżyca i oceany wybrzuszają się bardziej niż zwykle. Takie wyższe przypływy i niższe odpływy zdarzają się dwa razy w każdym miesiącu księżycowym.',
    source: 'https://oceanservice.noaa.gov/facts/springtide.html',
    scenario: 'orbit-change',
    params: { variant: 'tidal-shift' },
    options: [
      'Pływy całkowicie znikają na kilka dni',
      'Przypływy są wyższe, a odpływy niższe niż zwykle, bo Słońce pomaga Księżycowi',
      'Pływy słabną, bo Słońce i Księżyc nawzajem się znoszą',
      'Ocean na kilka godzin przestaje się poruszać',
    ],
    correctIndex: 1,
    theory:
      'Pływy wywołuje głównie Księżyc, ale Słońce także przyciąga wodę oceanów. Podczas nowiu i pełni obie siły ciągną wzdłuż tej samej linii i razem mocniej wybrzuszają wodę. Po angielsku takie pływy nazywa się „spring tides”, co nie ma nic wspólnego z wiosną, tylko z wodą, która jakby wyskakuje wyżej. Tydzień później Słońce i Księżyc ciągną pod kątem prostym, częściowo się znoszą, a pływy stają się słabsze.',
  },
  {
    id: 'W60',
    kind: 'what-if',
    category: 'stars',
    difficulty: 1,
    prompt:
      'Wyobraź sobie, że planeta nagle wymyka się grawitacji swojej gwiazdy, na przykład po bliskim spotkaniu z ogromną sąsiednią planetą. Co stanie się z nią dalej?',
    explanation:
      'Bez przyciągania gwiazdy planeta leci dalej w kierunku, w którym akurat się poruszała, i opuszcza swój układ. Staje się samotną planetą-włóczęgą, która bez żadnego słońca wędruje przez Drogę Mleczną.',
    source: 'https://science.nasa.gov/mission/roman-space-telescope/rogue-planets/',
    scenario: 'orbit-change',
    params: { variant: 'central-disappearance' },
    options: [
      'Natychmiast spadnie na swoją gwiazdę',
      'Zatrzyma się w miejscu i zawiśnie w pustce',
      'Poleci przed siebie i zostanie samotną planetą-włóczęgą wędrującą przez Galaktykę',
      'Sama zapłonie i stanie się nową gwiazdą',
    ],
    correctIndex: 2,
    theory:
      'Planety, które nie krążą wokół żadnej gwiazdy, astronomowie nazywają planetami swobodnymi albo włóczęgami. Najłatwiej z układu wyrzucane są lżejsze planety, bo gwiazda trzyma je słabiej niż masywne olbrzymy. Według nowych badań takich samotnych światów może być w naszej Galaktyce nawet sześć razy więcej niż planet krążących wokół gwiazd, czyli całe biliony. Kosmiczny Teleskop Nancy Grace Roman ma odnaleźć ich setki, w tym planety o masie podobnej do Ziemi.',
  },
];
