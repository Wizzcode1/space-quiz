import type { BodyRef, Question } from '../../../questions/question.model';

const SUN: Readonly<BodyRef> = {
  id: 'sun',
  name: 'Słońce',
  kind: 'star',
  radiusKm: 695_700,
  color: '#f4b942',
};

const EARTH: Readonly<BodyRef> = {
  id: 'earth',
  name: 'Ziemia',
  kind: 'planet',
  radiusKm: 6_371,
  color: '#2f6fd1',
};

const MOON: Readonly<BodyRef> = {
  id: 'moon',
  name: 'Księżyc',
  kind: 'moon',
  radiusKm: 1_738.1,
  color: '#a8acb5',
};

const GPS_SATELLITE: Readonly<BodyRef> = {
  id: 'gps-satellite',
  name: 'Satelita GPS',
  kind: 'spacecraft',
  radiusKm: 0.005,
  color: '#d6dde8',
};

export const BATCH_006_ODKRYWCA_2_QUESTIONS: readonly Question[] = [
  {
    id: 'D24',
    kind: 'distance',
    category: 'exploration',
    difficulty: 2,
    prompt:
      'Na jakiej wysokości nad powierzchnią Ziemi krążą satelity GPS, dzięki którym działa nawigacja w Twoim telefonie?',
    explanation:
      'Satelity GPS krążą po średniej orbicie okołoziemskiej około 20 200 km nad powierzchnią Ziemi, czyli ponad trzy promienie Ziemi nad naszymi głowami. Na tej wysokości każdy z nich okrąża planetę w 12 godzin, a w ciągu doby przelatuje nad tymi samymi dwoma punktami równika.',
    source: 'https://science.nasa.gov/earth/earth-observatory/catalog-of-earth-satellite-orbits/',
    bodies: [EARTH, GPS_SATELLITE],
    targetKm: 20_200,
    scale: { minKm: 500, maxKm: 200_000 },
    defaultUnit: 'km',
  },
  {
    id: 'D25',
    kind: 'distance',
    category: 'earth-moon',
    difficulty: 2,
    prompt:
      'Na jakiej wysokości przebiega linia Kármána — umowna granica, powyżej której według Międzynarodowej Federacji Lotniczej (FAI) zaczyna się kosmos?',
    explanation:
      'Linia Kármána leży zaledwie 100 km nad powierzchnią Ziemi, czyli bliżej niż wynosi odległość w linii prostej z Warszawy do Łodzi. Obliczenia pokazały, że mniej więcej na tej wysokości lot przestaje być lotnictwem, a staje się astronautyką, a Theodore von Kármán zaproponował okrągłe 100 km jako granicę.',
    source: 'https://www.fai.org/page/icare-boundary',
    bodies: [
      EARTH,
      {
        id: 'suborbital-rocket',
        name: 'Rakieta suborbitalna',
        kind: 'spacecraft',
        radiusKm: 0.005,
        color: '#e8e8e8',
      },
    ],
    targetKm: 100,
    scale: { minKm: 5, maxKm: 2_000 },
    defaultUnit: 'km',
  },
  {
    id: 'D26',
    kind: 'distance',
    category: 'exploration',
    difficulty: 2,
    prompt:
      'Jak blisko powierzchni Słońca przeleciała sonda Parker Solar Probe podczas rekordowego zbliżenia 24 grudnia 2024 roku?',
    explanation:
      'Parker Solar Probe minęła powierzchnię Słońca w odległości zaledwie około 6,1 mln km (3,8 mln mil), pędząc przez gorącą koronę słoneczną szybciej niż jakikolwiek wcześniejszy obiekt zbudowany przez człowieka. Choć mówi się o misji, która „dotknęła Słońca”, ten dystans to wciąż ponad cztery średnice samej gwiazdy, a sondę chroni przed żarem tarcza z pianki węglowej.',
    source:
      'https://science.nasa.gov/science-research/heliophysics/nasas-parker-solar-probe-makes-history-with-closest-pass-to-sun/',
    bodies: [
      SUN,
      {
        id: 'parker-solar-probe',
        name: 'Parker Solar Probe',
        kind: 'probe',
        radiusKm: 0.002,
        color: '#d9d4c7',
      },
    ],
    targetKm: 6_100_000,
    scale: { minKm: 100_000, maxKm: 150_000_000 },
    defaultUnit: 'million_km',
  },
  {
    id: 'S19',
    kind: 'speed',
    category: 'exploration',
    difficulty: 2,
    prompt:
      'Z jaką prędkością pędzi po orbicie satelita geostacjonarny, który oglądany z Ziemi wydaje się wisieć nieruchomo nad równikiem?',
    explanation:
      'Satelita geostacjonarny krąży 42 164 km od środka Ziemi i okrąża ją raz na 23 godziny 56 minut, co daje prędkość około 3,07 km/s, czyli ponad 11 000 km/h. Pozornie wisi nad jednym punktem tylko dlatego, że jego obieg idealnie nadąża za obrotem Ziemi, a niżej położone satelity, takie jak Aqua na wysokości 705 km, okrążają planetę w zaledwie 99 minut.',
    source: 'https://science.nasa.gov/earth/earth-observatory/catalog-of-earth-satellite-orbits/',
    preset: 'orbiting-body',
    subject: {
      id: 'geo-satellite',
      name: 'Satelita geostacjonarny',
      kind: 'spacecraft',
      radiusKm: 0.01,
      color: '#d6dde8',
    },
    centralBody: EARTH,
    orbitRadiusKm: 42_164,
    targetKmS: 3.07,
    scale: { minKmS: 0.1, maxKmS: 30 },
    defaultUnit: 'km_h',
  },
  {
    id: 'S20',
    kind: 'speed',
    category: 'earth-moon',
    difficulty: 2,
    prompt:
      'Z jaką prędkością przesuwa się punkt na równiku Księżyca wskutek obrotu Księżyca wokół własnej osi?',
    explanation:
      'Księżyc obraca się wokół osi raz na około 27,3 doby, czyli dokładnie w takim samym czasie, w jakim okrąża Ziemię. Punkt na jego równiku przesuwa się więc z prędkością zaledwie około 4,6 m/s, czyli 16,7 km/h — mniej więcej tyle, ile spokojnie jadący rowerzysta.',
    source: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/moonfact.html',
    preset: 'rotating-body',
    subject: MOON,
    targetKmS: 0.0046,
    scale: { minKmS: 0.0001, maxKmS: 1 },
    defaultUnit: 'km_h',
  },
  {
    id: 'S21',
    kind: 'speed',
    category: 'stars',
    difficulty: 2,
    prompt: 'Z jaką prędkością obraca się powierzchnia Słońca na jego równiku?',
    explanation:
      'Słońce nie jest ciałem stałym, więc jego równik obraca się szybciej niż okolice biegunów: raz na około 25 dni, a w pobliżu biegunów dopiero raz na około 34 dni. Przy promieniu 695 700 km daje to na równiku prędkość około 2 km/s, czyli ponad 7 000 km/h.',
    source: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/sunfact.html',
    preset: 'rotating-body',
    subject: SUN,
    targetKmS: 2.02,
    scale: { minKmS: 0.05, maxKmS: 50 },
    defaultUnit: 'km_s',
  },
  {
    id: 'C96',
    kind: 'choice',
    category: 'solar-system',
    difficulty: 2,
    prompt:
      'W filmach statki kosmiczne lawirują w gęstym roju skał pasa planetoid. Ile wynosi łączna masa wszystkich planetoid Układu Słonecznego?',
    options: [
      'Mniej więcej tyle, ile masa Ziemi',
      'Mniej niż masa ziemskiego Księżyca',
      'Mniej więcej tyle, ile masa Marsa',
      'Więcej niż masa Jowisza',
    ],
    correctIndex: 1,
    explanation:
      'Według NASA łączna masa wszystkich planetoid jest mniejsza niż masa samego Księżyca, a największa z nich, Westa, ma średnicę zaledwie około 530 km. Większość planetoid krąży w pasie między Marsem a Jowiszem, ale ta niewielka masa rozkłada się na ogromnym obszarze przestrzeni.',
    source: 'https://science.nasa.gov/solar-system/asteroids/facts/',
  },
  {
    id: 'C97',
    kind: 'choice',
    category: 'solar-system',
    difficulty: 2,
    prompt: 'Która planeta ma najwięcej potwierdzonych księżyców (stan na sierpień 2026 roku)?',
    options: ['Jowisz', 'Saturn', 'Uran', 'Neptun'],
    correctIndex: 1,
    explanation:
      'Według NASA Saturn miał w sierpniu 2026 roku aż 293 potwierdzone księżyce — znacznie więcej niż jakakolwiek inna planeta, w tym kojarzony z wielką rodziną księżyców Jowisz. Rozpiętość ich rozmiarów jest ogromna: od Tytana większego od planety Merkury po okruchy wielkości hali sportowej.',
    source: 'https://science.nasa.gov/saturn/moons/',
    showcase: {
      id: 'saturn-moons',
      name: 'Saturn',
      kind: 'planet',
      radiusKm: 58_232,
      color: '#d8c18c',
    },
  },
  {
    id: 'C98',
    kind: 'choice',
    category: 'earth-moon',
    difficulty: 2,
    prompt: 'W którym miesiącu Ziemia znajduje się najbliżej Słońca na swojej orbicie?',
    options: [
      'W czerwcu, gdy na półkuli północnej zaczyna się lato',
      'W marcu, w okolicach równonocy wiosennej',
      'W styczniu, w środku zimy na półkuli północnej',
      'W sierpniu, w czasie najgorętszych upałów w Europie',
    ],
    correctIndex: 2,
    explanation:
      'Ziemia przechodzi przez peryhelium, czyli punkt orbity najbliższy Słońca (około 147,1 mln km), w styczniu, a najdalej od niego (około 152,1 mln km) jest w lipcu. Ta różnica odległości ma niewielki wpływ na pogodę, bo pory roku wynikają z nachylenia osi obrotu Ziemi, a nie z jej odległości od Słońca.',
    source: 'https://spaceplace.nasa.gov/seasons/en/',
    showcase: EARTH,
  },
  {
    id: 'C99',
    kind: 'choice',
    category: 'earth-moon',
    difficulty: 2,
    prompt: 'Który szczyt górski jest najdalej od środka Ziemi, a więc najbliżej gwiazd?',
    options: [
      'Mount Everest w Himalajach',
      'Mauna Kea na Hawajach',
      'K2 w Karakorum',
      'Chimborazo w Ekwadorze',
    ],
    correctIndex: 3,
    explanation:
      'Ziemia jest lekko spłaszczona i wybrzuszona na równiku, a Chimborazo leży zaledwie jeden stopień na południe od niego. Choć mierzy 6 268 m nad poziomem morza, czyli prawie 2,6 km mniej niż Everest, jego wierzchołek jest ponad 2 km dalej od środka Ziemi niż szczyt Everestu.',
    source: 'https://oceanservice.noaa.gov/facts/highestpoint.html',
    showcase: EARTH,
  },
  {
    id: 'C100',
    kind: 'choice',
    category: 'exploration',
    difficulty: 2,
    prompt:
      'Jak chodzą zegary atomowe na satelitach GPS w porównaniu z identycznymi zegarami na powierzchni Ziemi?',
    options: [
      'Spóźniają się o około 38 mikrosekund na dobę, bo pędzą z ogromną prędkością orbitalną',
      'Chodzą dokładnie tak samo, bo zegary atomowe są niewrażliwe na grawitację i ruch',
      'Spieszą się o około 38 mikrosekund na dobę, dlatego jeszcze przed startem lekko się je spowalnia',
      'Spieszą się o około godzinę na rok, dlatego kontrola naziemna co roku ręcznie je przestawia',
    ],
    correctIndex: 2,
    explanation:
      'Wysoko nad Ziemią grawitacja jest słabsza, więc zgodnie z ogólną teorią względności czas płynie tam szybciej, a efekt ten przeważa nad spowolnieniem wynikającym z szybkiego ruchu satelity. W sumie zegar na orbicie GPS zyskiwałby około 38 mikrosekund na dobę, dlatego jego częstotliwość jeszcze na Ziemi obniża się z 10,23 MHz do 10,22999999543 MHz — bez tej poprawki błąd pozycji rósłby o ponad 10 km dziennie.',
    source: 'https://gssc.esa.int/navipedia/index.php/Relativistic_Clock_Correction',
    showcase: GPS_SATELLITE,
  },
  {
    id: 'C101',
    kind: 'choice',
    category: 'exploration',
    difficulty: 2,
    prompt:
      '18 listopada 2026 roku sonda Voyager 1 osiągnęła kamień milowy, którego nie zdobył wcześniej żaden obiekt zbudowany przez człowieka. Jaki?',
    options: [
      'Jako pierwsza opuściła Drogę Mleczną i weszła w przestrzeń międzygalaktyczną',
      'Po raz pierwszy przekroczyła heliopauzę i weszła w przestrzeń międzygwiazdową',
      'Dotarła do orbity najbliższej gwiazdy, Proximy Centauri',
      'Oddaliła się od Ziemi na odległość jednego dnia świetlnego',
    ],
    correctIndex: 3,
    explanation:
      'Dzień świetlny to odległość, jaką światło pokonuje w ciągu doby — około 25,9 mld km. Voyager 1, wystrzelony w 1977 roku, po ponad 49 latach lotu jest tak daleko, że sygnał radiowy wysłany z Ziemi potrzebuje całej doby, by do niego dotrzeć, a odpowiedź sondy kolejnej doby, by wrócić.',
    source: 'https://science.nasa.gov/mission/voyager/voyager-1/',
    showcase: {
      id: 'voyager-1-light-day',
      name: 'Voyager 1',
      kind: 'probe',
      radiusKm: 0.002,
      color: '#d8d2c4',
    },
  },
  {
    id: 'C102',
    kind: 'choice',
    category: 'stars',
    difficulty: 2,
    prompt:
      'Na przełomie 2019 i 2020 roku czerwony nadolbrzym Betelgeza w Orionie stracił ponad dwie trzecie swojego blasku. Co według obserwacji Teleskopu Hubble’a wywołało to „Wielkie Przygaśnięcie”?',
    options: [
      'Gwiazda zaczęła zapadać się tuż przed wybuchem supernowej',
      'Przed tarczą gwiazdy przeleciała krążąca wokół niej olbrzymia planeta',
      'Gwiazda wyrzuciła gorącą materię, która ostygła w obłok pyłu przesłaniający część jej tarczy',
      'Gwiazda na kilka miesięcy całkowicie wstrzymała reakcje termojądrowe w jądrze',
    ],
    correctIndex: 2,
    explanation:
      'Hubble zarejestrował gorącą, gęstą materię wyrzuconą z powierzchni gwiazdy, która oddaliła się na miliony kilometrów, ostygła i skondensowała w obłok pyłu. Pył przesłonił około jednej czwartej tarczy Betelgezy, a w kwietniu 2020 roku jej jasność wróciła do normy, więc gwiazda wcale nie stała u progu wybuchu.',
    source:
      'https://science.nasa.gov/missions/hubble/hubble-finds-that-betelgeuses-mysterious-dimming-is-due-to-a-traumatic-outburst/',
    showcase: {
      id: 'betelgeuse-dimming',
      name: 'Betelgeza',
      kind: 'star',
      color: '#e0603a',
    },
  },
  {
    id: 'C103',
    kind: 'choice',
    category: 'black-holes',
    difficulty: 2,
    prompt:
      'Teleskop Chandra wykrył fale ciśnienia rozchodzące się w gorącym gazie wokół supermasywnej czarnej dziury w Gromadzie w Perseuszu. Jakiemu dźwiękowi odpowiadają?',
    options: [
      'Wysokiemu piskowi na granicy słyszalności, podobnemu do głosu nietoperza',
      'Nucie b (si bemol) aż 57 oktaw poniżej środkowego C — o wiele za niskiej dla ludzkiego ucha',
      'Dźwiękowi a, czyli tej samej nucie, do której stroi się orkiestry',
      'Żadnemu, bo czarne dziury pochłaniają wszystkie fale, także dźwiękowe',
    ],
    correctIndex: 1,
    explanation:
      'Wybuchowa aktywność supermasywnej czarnej dziury w galaktyce Perseus A wydmuchuje w gorącym gazie gromady olbrzymie bąble, które wywołują fale ciśnienia, czyli prawdziwy dźwięk. Ich wysokość odpowiada nucie b o 57 oktaw niższej od środkowego C, ponad biliard razy poniżej granicy ludzkiego słuchu, a energia tych fal podgrzewa gaz i nie pozwala mu ostygnąć w biliony nowych gwiazd.',
    source: 'https://chandra.harvard.edu/photo/2003/perseus/',
    showcase: {
      id: 'perseus-a-black-hole',
      name: 'Perseus A',
      kind: 'black-hole',
      color: '#7fb2ff',
    },
  },
  {
    id: 'C104',
    kind: 'choice',
    category: 'galaxies-cosmology',
    difficulty: 2,
    prompt:
      'Galaktyka Andromedy, odległa o 2,5 miliona lat świetlnych, jest widoczna gołym okiem z ciemnego miejsca. Jak duża jest na niebie w porównaniu z tarczą Księżyca w pełni?',
    options: [
      'Jest punktem mniejszym od najsłabszej gwiazdy widocznej gołym okiem',
      'Ma około jednej dziesiątej średnicy tarczy Księżyca',
      'Ma dokładnie taką samą średnicę jak tarcza Księżyca',
      'Rozciąga się na około sześć średnic tarczy Księżyca w pełni',
    ],
    correctIndex: 3,
    explanation:
      'Choć światło Andromedy leci do nas 2,5 miliona lat, galaktyka jest tak ogromna, że jej rozmiar kątowy sześciokrotnie przewyższa średnicę tarczy Księżyca w pełni. Jej łączny blask o jasności 3,1 magnitudo pozwala dostrzec ją bez lornetki nawet przy umiarkowanym zanieczyszczeniu światłem, najlepiej w listopadzie.',
    source:
      'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-31/',
    showcase: {
      id: 'andromeda-angular-size',
      name: 'Galaktyka Andromedy',
      kind: 'galaxy',
      radiusKm: 5e17,
      color: '#d8cfe8',
    },
  },
  {
    id: 'C105',
    kind: 'choice',
    category: 'galaxies-cosmology',
    difficulty: 2,
    prompt:
      'Około 380 000 lat po Wielkim Wybuchu Wszechświat stał się przezroczysty i wyemitował promieniowanie tła. Jak długo potem trwały kosmiczne „wieki ciemne”, zanim zapłonęły pierwsze gwiazdy?',
    options: [
      'Zaledwie kilka minut',
      'Około 200 milionów lat',
      'Około 4,6 miliarda lat, czyli tyle, ile liczy Układ Słoneczny',
      'Około 13 miliardów lat, bo pierwsze gwiazdy zapłonęły niedawno',
    ],
    correctIndex: 1,
    explanation:
      'Po uwolnieniu promieniowania tła Wszechświat wypełniały głównie atomy wodoru i helu, a wodór pochłaniał krótsze fale światła, więc przez kolejne około 200 milionów lat nie świeciła w nim żadna gwiazda. Pierwsze gwiazdy, które zakończyły te wieki ciemne, były od 30 do 300 razy masywniejsze od Słońca i miliony razy jaśniejsze.',
    source: 'https://science.nasa.gov/universe/overview/',
    showcase: {
      id: 'first-stars',
      name: 'Pierwsze gwiazdy',
      kind: 'star',
      color: '#9ec5ff',
    },
  },
  {
    id: 'C106',
    kind: 'choice',
    category: 'black-holes',
    difficulty: 2,
    prompt:
      'Czarna dziura Gaia BH1, odkryta w 2022 roku, okazała się najbliższą znaną czarną dziurą. Jak daleko od Ziemi się znajduje?',
    options: [
      'Około 4 lat świetlnych, tuż obok Proximy Centauri',
      'Około 1 600 lat świetlnych, w gwiazdozbiorze Wężownika',
      'Około 26 000 lat świetlnych, w centrum Drogi Mlecznej',
      'Około 2,5 miliona lat świetlnych, w Galaktyce Andromedy',
    ],
    correctIndex: 1,
    explanation:
      'Gaia BH1 ma masę około 10 Słońc i leży około 1 600 lat świetlnych od nas, trzy razy bliżej niż poprzednia rekordzistka. Jest „uśpiona”, bo nie pochłania gazu i nie świeci w promieniach rentgenowskich, a zdradziło ją jedynie kołysanie podobnej do Słońca gwiazdy, która krąży wokół niej w odległości zbliżonej do dystansu Ziemia–Słońce.',
    source: 'https://noirlab.edu/public/news/noirlab2227/',
    showcase: {
      id: 'gaia-bh1',
      name: 'Gaia BH1',
      kind: 'black-hole',
      radiusKm: 30,
      color: '#2b2238',
    },
  },
  {
    id: 'W61',
    kind: 'what-if',
    category: 'stars',
    difficulty: 2,
    prompt:
      'Mniej więcej co 11 lat Słońce przechodzi przez maksimum swojego cyklu aktywności, a jego pole magnetyczne staje się wyjątkowo splątane. Co dzieje się wtedy ze Słońcem i z Ziemią?',
    explanation:
      'W szczycie cyklu na Słońcu przybywa plam, rozbłysków i koronalnych wyrzutów masy, a jego bieguny magnetyczne zamieniają się miejscami. Częstsze burze geomagnetyczne rozświetlają ziemskie niebo zorzami i mogą zakłócać satelity, łączność radiową, GPS oraz sieci energetyczne.',
    source:
      'https://science.nasa.gov/science-research/heliophysics/nasa-noaa-sun-reaches-maximum-phase-in-11-year-solar-cycle/',
    scenario: 'particle-burst',
    params: { variant: 'cme-aurora' },
    options: [
      'Słońce na kilka miesięcy przygasa i na Ziemi zaczyna się krótka epoka lodowcowa',
      'Bieguny magnetyczne Słońca zamieniają się miejscami, a częstsze rozbłyski i wyrzuty masy wywołują zorze i burze geomagnetyczne',
      'Słońce zaczyna obracać się w przeciwną stronę i na Ziemi przez rok nie widać plam słonecznych',
      'Ziemia zbliża się do Słońca o kilka milionów kilometrów, co wywołuje rekordowe upały',
    ],
    correctIndex: 1,
    theory:
      'Plamy słoneczne to chłodniejsze obszary, w których skupiają się linie silnego pola magnetycznego, dlatego ich liczba służy naukowcom do śledzenia cyklu aktywności Słońca. Mniej więcej co 11 lat, w szczycie cyklu, bieguny magnetyczne Słońca zamieniają się miejscami — na Ziemi wyglądałoby to tak, jakby biegun północny i południowy co dekadę zamieniały się rolami. W październiku 2024 roku NASA i NOAA ogłosiły, że Słońce weszło w fazę maksimum 25 cyklu słonecznego. Już w maju 2024 roku seria silnych rozbłysków i koronalnych wyrzutów masy wywołała najsilniejszą burzę geomagnetyczną od dwóch dekad i być może jeden z najsilniejszych pokazów zorzy od 500 lat.',
  },
  {
    id: 'W62',
    kind: 'what-if',
    category: 'earth-moon',
    difficulty: 2,
    prompt:
      '15 lutego 2013 roku planetoida wielkości domu wpadła z ogromną prędkością w atmosferę nad rosyjskim Czelabińskiem. Co się wydarzyło?',
    explanation:
      'Planetoida eksplodowała w powietrzu nad Czelabińskiem, uwalniając energię równą około 440 000 ton trotylu. Fala uderzeniowa uszkodziła budynki i wybiła szyby na obszarze około 500 km², a setki rannych ucierpiały głównie od odłamków szkła.',
    source: 'https://science.nasa.gov/solar-system/asteroids/facts/',
    scenario: 'impact',
    options: [
      'Spala się bez śladu wysoko w atmosferze jak zwykła spadająca gwiazda',
      'Uderza w miasto w całości i wybija krater szeroki na kilkadziesiąt kilometrów',
      'Odbija się od atmosfery jak kamień od wody i wraca w przestrzeń kosmiczną',
      'Eksploduje w powietrzu, a fala uderzeniowa wybija szyby na setkach kilometrów kwadratowych',
    ],
    correctIndex: 3,
    theory:
      'Nawet niewielka planetoida wchodzi w atmosferę z prędkością wielu kilometrów na sekundę i niesie ogromną energię ruchu. Opór powietrza gwałtownie ją rozgrzewa i rozrywa, a cała energia może zostać uwolniona w jednym potężnym wybuchu wysoko nad ziemią. Według NASA obiekty o średnicy około 10 metrów trafiają w Ziemię mniej więcej raz na dekadę, wywołując bardzo jasną kulę ognia i silny huk zdolny wybić pobliskie okna. Podobne zdarzenie nastąpiło w 1908 roku nad syberyjską Tunguską, gdzie fala uderzeniowa powaliła drzewa na setkach kilometrów kwadratowych.',
  },
  {
    id: 'W63',
    kind: 'what-if',
    category: 'solar-system',
    difficulty: 2,
    prompt:
      'W 2017 roku sondzie Cassini kończyło się paliwo po 13 latach badania Saturna. Co zrobili z nią inżynierowie NASA po serii 22 brawurowych przelotów przez szczelinę między planetą a jej pierścieniami?',
    explanation:
      'Pozbawiona paliwa sonda mogłaby kiedyś niekontrolowanie uderzyć w Enceladusa lub Tytana i zanieczyścić je ziemskimi drobnoustrojami, a oba księżyce są obiecującymi miejscami poszukiwań życia. Dlatego 15 września 2017 roku NASA celowo wprowadziła Cassini w atmosferę Saturna, gdzie sonda przesyłała dane do ostatniej chwili, a potem spłonęła jak meteor.',
    source: 'https://science.nasa.gov/mission/cassini/grand-finale/overview/',
    scenario: 'flyby',
    params: { variant: 'ring-crossing' },
    options: [
      'Zostawili ją na wiecznej orbicie wewnątrz pierścieni jako stację przekaźnikową',
      'Celowo skierowali ją w atmosferę Saturna, by nigdy nie zanieczyściła Enceladusa ani Tytana',
      'Rozbili ją o lodową powierzchnię Enceladusa, by zbadać jego podlodowy ocean',
      'Zawrócili ją ku Ziemi, by spłonęła w atmosferze nad Pacyfikiem',
    ],
    correctIndex: 1,
    theory:
      'Sonda Cassini weszła na orbitę Saturna w 2004 roku, a do jej najważniejszych odkryć należą globalny ocean pod lodem Enceladusa oraz morza ciekłego metanu na Tytanie. W kwietniu 2017 roku bliski przelot obok Tytana skierował ją na trasę wiodącą przez szczelinę szerokości około 2 000 km między Saturnem a jego pierścieniami. Podczas 22 nurkowań nazwanych Wielkim Finałem sonda zmierzyła pole grawitacyjne i magnetyczne planety oraz złapała drobiny lodu z pierścieni opadające do atmosfery. Żadna sonda nie zapuściła się wcześniej w ten obszar, dlatego tak ryzykowne manewry zaplanowano dopiero na sam koniec misji.',
  },
  {
    id: 'W64',
    kind: 'what-if',
    category: 'solar-system',
    difficulty: 2,
    prompt:
      'Kometa przy każdym przelocie obok Słońca gubi wzdłuż swojej orbity smugę drobnego pyłu. Co się dzieje, gdy Ziemia co roku przecina taki pozostawiony szlak?',
    explanation:
      'Większość okruchów kometarnego pyłu ma rozmiary od ziarnka piasku do ziarnka grochu i spala się w atmosferze, zanim dotrze do gruntu. Dlatego co roku w tych samych dniach obserwujemy roje meteorów, na przykład sierpniowe Perseidy, które są drobinami komety Swift-Tuttle.',
    source: 'https://science.nasa.gov/solar-system/meteors-meteorites/facts/',
    scenario: 'flyby',
    params: { variant: 'comet' },
    options: [
      'Na niebie pojawia się rój meteorów, bo drobiny spalają się w atmosferze jako „spadające gwiazdy”',
      'Ziemia zostaje na kilka dni otoczona warkoczem komety, a niebo świeci na zielono nawet w dzień',
      'Na powierzchnię spada deszcz dużych meteorytów wybijających kratery w wielu krajach',
      'Pył zasłania Słońce i co roku wywołuje częściowe zaćmienie widoczne na całej Ziemi',
    ],
    correctIndex: 0,
    theory:
      'Zbliżająca się do Słońca kometa nagrzewa się i uwalnia drobiny pyłu, które z czasem rozciągają się wzdłuż całej jej orbity. Orbita Ziemi przecina niektóre z tych strumieni zawsze w tym samym miejscu, a więc mniej więcej w tej samej dacie każdego roku. Perseidy, z maksimum około 12 sierpnia, to szczątki komety Swift-Tuttle, która okrąża Słońce raz na 135 lat. Słynna kometa Halleya zsyła nam co roku aż dwa roje: majowe Eta Akwarydy i październikowe Orionidy.',
  },
  {
    id: 'W65',
    kind: 'what-if',
    category: 'galaxies-cosmology',
    difficulty: 2,
    prompt:
      'Światło odległej supernowej biegnie do nas obok masywnej galaktyki w gromadzie MACS J1149, a każdy promień pokonuje nieco inną drogę. Co w latach 2014–2015 zobaczył Kosmiczny Teleskop Hubble’a?',
    explanation:
      'Grawitacja galaktyki w gromadzie ugięła światło supernowej nazwanej Refsdal, która w 2014 roku ukazała się jednocześnie w czterech miejscach, tworząc krzyż Einsteina. Ponieważ światło każdego obrazu biegnie inną drogą, astronomowie przewidzieli kolejne pojawienie się tej samej eksplozji i 11 grudnia 2015 roku Hubble rzeczywiście je zarejestrował.',
    source:
      'https://science.nasa.gov/missions/hubble/hubble-captures-first-ever-predicted-exploding-star/',
    scenario: 'lensing',
    options: [
      'Supernowa zniknęła na zawsze, bo galaktyka w gromadzie całkowicie pochłonęła jej światło',
      'Tę samą supernowę widać było w kilku miejscach naraz, a jej przewidziana „powtórka” pojawiła się rok później',
      'Supernowa wyglądała na rozciągniętą w długą linię, ale tylko przez jedną noc',
      'Gromada odbiła światło supernowej z powrotem w stronę, z której przyleciało',
    ],
    correctIndex: 1,
    theory:
      'Masywne galaktyki i gromady galaktyk zakrzywiają przestrzeń wokół siebie i działają jak ogromne, choć niedoskonałe soczewki. Światło jednego odległego obiektu może dotrzeć do nas kilkoma drogami o różnej długości, przez co widzimy go w kilku miejscach nieba i w różnych chwilach. Supernowa Refsdal wybuchła prawie 10 miliardów lat temu, a obliczenia pokazały, że jeden z jej obrazów pojawił się już w 1998 roku, zanim ktokolwiek go wypatrzył. W 2015 roku astronomowie po raz pierwszy w historii trafnie zapowiedzieli z wyprzedzeniem, kiedy i gdzie zobaczymy „powtórkę” wybuchu gwiazdy.',
  },
  {
    id: 'W66',
    kind: 'what-if',
    category: 'exploration',
    difficulty: 2,
    prompt:
      '4 lipca 2005 roku sonda Deep Impact wypuściła ważący 372 kg pocisk, który uderzył w jądro komety Tempel 1 z prędkością 37 000 km/h. Co się stało?',
    explanation:
      'Zderzenie wyzwoliło energię równą około 4,7 tony trotylu, wybiło krater o średnicy około 150 m i wyrzuciło tak gęsty obłok pyłu, że przesłonił on krater przed kamerami. Analiza danych pokazała, że jądro komety w około 75% składa się z pustej przestrzeni, a sama kometa pochodzi najpewniej z Obłoku Oorta.',
    source: 'https://science.nasa.gov/mission/deep-impact-epoxi/',
    scenario: 'impact',
    options: [
      'Pocisk odbił się od jądra jak od stalowej płyty, nie zostawiając śladu',
      'Kometa rozpadła się na tysiące odłamków, które odleciały w stronę Ziemi',
      'Uderzenie wybiło krater i potężny obłok pyłu, ujawniając, że jądro jest w dużej części puste',
      'Kometa zmieniła orbitę i zaczęła krążyć wokół Ziemi jak drugi księżyc',
    ],
    correctIndex: 2,
    theory:
      'Komety to lodowo-pyłowe pozostałości z epoki narodzin Układu Słonecznego, dlatego naukowcy chcieli zajrzeć pod ich powierzchnię. Misja Deep Impact składała się z dwóch części: sondy przelotowej z kamerami oraz pocisku, który samodzielnie wszedł na kurs kolizyjny z kometą. Kilka minut po uderzeniu sonda przeleciała około 500 km od jądra i sfotografowała obłok wyrzuconego materiału. Zderzenie obserwowały jednocześnie teleskopy naziemne i kosmiczne, w tym Hubble i Spitzer, a także europejska sonda Rosetta z odległości około 80 milionów kilometrów.',
  },
  {
    id: 'W67',
    kind: 'what-if',
    category: 'stars',
    difficulty: 2,
    prompt:
      '17 sierpnia 2017 roku detektory LIGO i Virgo zarejestrowały fale grawitacyjne ze zderzenia dwóch gwiazd neutronowych odległych o 130 milionów lat świetlnych. Co zarejestrowały w tym samym czasie zwykłe teleskopy?',
    explanation:
      'Zaledwie 1,7 sekundy po fali grawitacyjnej teleskop Fermi zarejestrował krótki rozbłysk promieniowania gamma, a w ciągu 12 godzin astronomowie wypatrzyli świecącą kulę ognia w galaktyce NGC 4993. Po 130 milionach lat podróży fale grawitacyjne i światło dotarły do nas niemal jednocześnie, a astronomowie po raz pierwszy zobaczyli i „usłyszeli” to samo zderzenie.',
    source: 'https://www.ligo.caltech.edu/news/ligo20171016',
    scenario: 'binary-merger',
    params: { variant: 'ns-ns' },
    options: [
      'Nic, bo zderzenia gwiazd neutronowych nie wysyłają żadnego światła',
      'Rozbłysk gamma niemal w tej samej chwili, a kilka godzin później świecącą kulę ognia w odległej galaktyce',
      'Światło zderzenia, które dotarło dopiero 130 lat po fali grawitacyjnej',
      'Nową jasną gwiazdę widoczną gołym okiem w dzień przez kilka miesięcy',
    ],
    correctIndex: 1,
    theory:
      'Gwiazdy neutronowe to zapadnięte jądra dawnych masywnych gwiazd, tak gęste, że ich materia składa się głównie z neutronów. Gdy dwie takie gwiazdy krążą coraz ciaśniej i wreszcie się zderzają, wysyłają w przestrzeń zarówno fale grawitacyjne, jak i promieniowanie elektromagnetyczne. Trzy detektory fal grawitacyjnych pozwoliły zawęzić obszar nieba na tyle, że teleskopy szybko znalazły źródło na skraju galaktyki NGC 4993. Odległość wyznaczona przez astronomów zgodziła się z oszacowaniem LIGO, a odkrycie dowiodło, że zderzenia gwiazd neutronowych są źródłem krótkich błysków gamma.',
  },
  {
    id: 'W68',
    kind: 'what-if',
    category: 'galaxies-cosmology',
    difficulty: 2,
    prompt:
      'Gdyby Wszechświat był nieskończenie stary, nieskończenie wielki i niezmienny, w każdym kierunku nasz wzrok trafiałby w końcu na powierzchnię jakiejś gwiazdy. Dlaczego więc nocne niebo jest ciemne?',
    explanation:
      'Ten problem nazywa się paradoksem Olbersa, a pył międzygwiezdny go nie rozwiązuje, bo pochłoniętą energię szybko wypromieniowuje z powrotem. Wszechświat nie jest jednak nieskończenie stary, więc światło z najdalszych obszarów nie zdążyło do nas dotrzeć, a rozszerzanie się kosmosu dodatkowo osłabia blask odległych gwiazd i galaktyk.',
    source: 'https://www.astro.ucla.edu/~wright/cosmology_faq.html',
    scenario: 'expansion',
    options: [
      'Bo pył międzygwiezdny trwale pochłania światło dalekich gwiazd i niczego nie wypromieniowuje',
      'Bo Wszechświat ma skończony wiek, a jego rozszerzanie osłabia światło dalekich źródeł',
      'Bo poza Drogą Mleczną nie istnieją już żadne inne galaktyki ani gwiazdy',
      'Bo atmosfera Ziemi nocą odbija całe światło gwiazd z powrotem w kosmos',
    ],
    correctIndex: 1,
    theory:
      'Paradoks nosi imię niemieckiego astronoma Heinricha Olbersa, który zastanawiał się, dlaczego niebo między gwiazdami jest czarne. W nieskończonym, wiecznym i niezmiennym Wszechświecie każda linia wzroku kończyłaby się na jakiejś gwieździe, a całe niebo jaśniałoby jak powierzchnia Słońca. Wszechświat ma jednak około 13,8 miliarda lat, więc widzimy tylko te obiekty, których światło zdążyło do nas dotrzeć. Rozszerzanie się przestrzeni dodatkowo rozciąga fale świetlne dalekich galaktyk ku czerwieni i zmniejsza docierającą do nas energię, a oba efekty razem sprawiają, że noc jest ciemna.',
  },
];
