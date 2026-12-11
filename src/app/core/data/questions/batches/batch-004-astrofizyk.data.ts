import type { BodyRef, Question } from '../../../questions/question.model';

const EARTH: Readonly<BodyRef> = {
  id: 'earth',
  name: 'Ziemia',
  kind: 'planet',
  radiusKm: 6_371,
  color: '#2f6fd1',
};

const SAGITTARIUS_A: Readonly<BodyRef> = {
  id: 'sagittarius-a',
  name: 'Sagittarius A*',
  kind: 'black-hole',
  radiusKm: 12_000_000,
  color: '#e9863a',
};

export const BATCH_004_ASTROFIZYK_QUESTIONS: readonly Question[] = [
  {
    id: 'D22',
    kind: 'distance',
    category: 'black-holes',
    difficulty: 4,
    prompt:
      'Z jakiej przybliżonej odległości dotarł do Ziemi sygnał GW150914 — pierwsza w historii bezpośrednio zarejestrowana fala grawitacyjna ze zlania dwóch czarnych dziur?',
    explanation:
      'Zjawisko GW150914 wykryte 14 września 2015 roku przez detektory LIGO zaszło w odległości około 1,3 miliarda lat świetlnych od Ziemi. W ułamku sekundy dwie czarne dziury o masach około 29 i 36 mas Słońca zamieniły równowartość trzech mas Słońca bezpośrednio w energię fal grawitacyjnych.',
    source: 'https://www.ligo.caltech.edu/news/ligo20160211',
    bodies: [
      EARTH,
      {
        id: 'gw150914',
        name: 'GW150914',
        kind: 'black-hole',
        radiusKm: 190,
        color: '#eb8c3f',
      },
    ],
    targetKm: 12_300_000_000_000_000_000_000,
    scale: {
      minKm: 100_000_000_000_000_000_000,
      maxKm: 500_000_000_000_000_000_000_000,
    },
    defaultUnit: 'light_years',
  },
  {
    id: 'D23',
    kind: 'distance',
    category: 'galaxies-cosmology',
    difficulty: 4,
    prompt:
      'W jakiej przybliżonej odległości od Ziemi leży Gromada w Warkoczu Bereniki (Abell 1656), w której Fritz Zwicky po raz pierwszy wskazał na obecność ciemnej materii?',
    explanation:
      'Bogata Gromada w Warkoczu Bereniki oddalona jest od nas o około 300 milionów lat świetlnych i skupia tysiące głównie eliptycznych galaktyk w sferze o średnicy ponad 20 milionów lat świetlnych. Badając w latach trzydziestych dwudziestego wieku duże prędkości jej galaktyk, Fritz Zwicky wykazał, że bez ogromnej masy niewidocznej materii gromada rozpadłaby się grawitacyjnie.',
    source: 'https://esahubble.org/images/heic0813a/',
    bodies: [
      EARTH,
      {
        id: 'coma-cluster',
        name: 'Gromada Coma',
        kind: 'galaxy',
        color: '#e0bf8a',
      },
    ],
    targetKm: 2_840_000_000_000_000_000_000,
    scale: {
      minKm: 50_000_000_000_000_000_000,
      maxKm: 100_000_000_000_000_000_000_000,
    },
    defaultUnit: 'light_years',
  },
  {
    id: 'S17',
    kind: 'speed',
    category: 'black-holes',
    difficulty: 4,
    prompt:
      'Jaką maksymalną prędkość orbitalną osiąga gwiazda S2 podczas przejścia przez perycentrum w odległości zaledwie 120 jednostek astronomicznych od czarnej dziury Sagittarius A*?',
    explanation:
      'Podczas największego zbliżenia do supermasywnej czarnej dziury w centrum Drogi Mlecznej gwiazda S2 rozpędza się do około 7 650 km/s, czyli ponad 2,5 procent prędkości światła. Przy tak ekstremalnej prędkości instrument GRAVITY na Bardzo Dużym Teleskopie ESO po raz pierwszy zmierzył grawitacyjne przesunięcie ku czerwieni przewidziane przez ogólną teorię względności.',
    source: 'https://www.eso.org/public/news/eso1825/',
    preset: 'orbiting-body',
    subject: {
      id: 'star-s2',
      name: 'Gwiazda S2',
      kind: 'star',
      radiusKm: 5_000_000,
      color: '#a9d0ff',
    },
    centralBody: SAGITTARIUS_A,
    orbitRadiusKm: 18_000_000_000,
    targetKmS: 7_650,
    scale: { minKmS: 300, maxKmS: 60_000 },
    defaultUnit: 'percent_c',
  },
  {
    id: 'S18',
    kind: 'speed',
    category: 'stars',
    difficulty: 4,
    prompt:
      'Ile wynosi prędkość ucieczki z poziomu fotosfery Słońca, jaką musiałaby uzyskać cząstka lub sonda, aby bez dalszego napędu opuścić pole grawitacyjne naszej gwiazdy?',
    explanation:
      'Prędkość ucieczki bezpośrednio z powierzchni widzialnej Słońca wynosi około 617,6 km/s, czyli ponad 2,2 miliona kilometrów na godzinę. Jest ona ponad 55 razy większa niż prędkość ucieczki z powierzchni Ziemi i stanowi ponad dwie dziesiąte procenta prędkości światła.',
    source: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/sunfact.html',
    preset: 'linear-flyby',
    subject: {
      id: 'solar-escape-probe',
      name: 'Cząstka uciekająca ze Słońca',
      kind: 'probe',
      radiusKm: 0.01,
      color: '#ffd27a',
    },
    targetKmS: 617.6,
    scale: { minKmS: 30, maxKmS: 5_000 },
    defaultUnit: 'km_s',
  },
  {
    id: 'C75',
    kind: 'choice',
    category: 'stars',
    difficulty: 4,
    prompt:
      'Jaki mechanizm fizyczny powstrzymuje zapadanie grawitacyjne białego karła mimo ustania reakcji termojądrowych, aż do granicy Chandrasekhara wynoszącej około 1,4 masy Słońca?',
    options: [
      'Ciśnienie zdegenerowanego gazu elektronowego wynikające z kwantowego zakazu Pauliego',
      'Ciśnienie promieniowania z fuzji żelaza w złoto w cienkiej warstwie podpowierzchniowej',
      'Siła odśrodkowa naddźwiękowej konwekcji w wodorowej koronie gwiazdy',
      'Odpychanie elektrostatyczne dodatnio naładowanych jąder helu pozbawionych elektronów',
    ],
    correctIndex: 0,
    explanation:
      'W gęstym wnętrzu białego karła wszystkie dolne stany kwantowe są szczelnie obsadzone przez elektrony, a zakaz Pauliego nie pozwala wcisnąć dwóch identycznych fermionów w ten sam stan. Wynikające stąd ciśnienie zdegenerowanego gazu elektronowego nie zależy od temperatury, lecz powyżej masy około 1,4 masy Słońca przestaje wystarczać do zrównoważenia grawitacji.',
    source: 'https://imagine.gsfc.nasa.gov/science/objects/dwarfs2.html',
    showcase: {
      id: 'chandrasekhar-wd',
      name: 'Biały karzeł',
      kind: 'star',
      radiusKm: 6_000,
      color: '#dceeff',
    },
  },
  {
    id: 'C76',
    kind: 'choice',
    category: 'black-holes',
    difficulty: 4,
    prompt:
      'Ile wynosiłby promień Schwarzschilda, czyli promień horyzontu zdarzeń nieobracającej się czarnej dziury o masie dokładnie równej masie Słońca?',
    options: [
      'Około 3 milimetrów',
      'Około 3 kilometrów',
      'Około 300 kilometrów',
      'Około 3 000 kilometrów',
    ],
    correctIndex: 1,
    explanation:
      'Ze wzoru na promień Schwarzschilda wynika, że ściśnięcie całej masy Słońca do kuli o promieniu około 3 kilometrów zrównuje prędkość ucieczki z prędkością światła. Dla porównania masa całej Ziemi musiałaby zostać skompresowana do kulki o promieniu zaledwie 9 milimetrów, aby utworzyć horyzont zdarzeń.',
    source: 'https://imagine.gsfc.nasa.gov/science/objects/black_holes2.html',
    showcase: {
      id: 'solar-schwarzschild-bh',
      name: 'Czarna dziura 1 M☉',
      kind: 'black-hole',
      radiusKm: 3,
      color: '#e07a35',
    },
  },
  {
    id: 'C77',
    kind: 'choice',
    category: 'stars',
    difficulty: 4,
    prompt:
      'Dlaczego uformowanie jądra zbudowanego z pierwiastków grupy żelaza kończy stabilną syntezę termojądrową we wnętrzu masywnej gwiazdy i prowadzi do kolapsu w ułamku sekundy?',
    options: [
      'Jądra żelaza natychmiast rozpadają się promieniotwórczo na czysty wodór i wychładzają gwiazdę do zera bezwzględnego',
      'Żelazo całkowicie pochłania fale grawitacyjne i blokuje transport ciepła przez konwekcję',
      'Jądra grupy żelaza mają najwyższą energię wiązania na nukleon, więc ich dalsza fuzja pochłania energię zamiast ją wydzielać',
      'W temperaturze miliarda kelwinów żelazo staje się nadprzewodnikiem wypychającym całe jądro poza gwiazdę',
    ],
    correctIndex: 2,
    explanation:
      'Jądra atomowe z grupy żelaza i niklu mają najwyższą energię wiązania przypadającą na pojedynczy nukleon spośród wszystkich pierwiastków. Łączenie żelaza w jeszcze cięższe jądra jest reakcją endotermiczną pochłaniającą energię zamiast wytwarzać ciśnienie cieplne, więc jądro gwiazdy traci podparcie przeciw grawitacji.',
    source: 'https://imagine.gsfc.nasa.gov/science/objects/supernovae1.html',
    showcase: {
      id: 'supergiant-iron-core',
      name: 'Nadolbrzym przed kolapsem',
      kind: 'star',
      radiusKm: 400_000_000,
      color: '#e36c45',
    },
  },
  {
    id: 'C78',
    kind: 'choice',
    category: 'stars',
    difficulty: 4,
    prompt:
      'W jakiej postaci ucieka w przestrzeń około 99 procent energii wiązania grawitacyjnego wyzwalanej podczas zapadania się jądra masywnej gwiazdy do gwiazdy neutronowej?',
    options: [
      'W postaci światła widzialnego rozświetlającego galaktykę przez kilka miesięcy',
      'W postaci fal radiowych o częstotliwości pojedynczych herców',
      'W postaci energii kinetycznej pyłu krzemianowego wyrzucanego w mgławicę',
      'W postaci krótkiego, gigantycznego impulsu neutrin i antyneutrin uciekających z zapadającego się jądra',
    ],
    correctIndex: 3,
    explanation:
      'Gdy jądro gwiazdy zapada się w gorącą gwiazdę neutronową, niemal cała wyzwolona energia grawitacyjna zostaje uniesiona w ciągu kilkunastu sekund przez gigantyczny impuls neutrin i antyneutrin. Spektakularny blask światła widzialnego supernowej oraz energia kinetyczna odrzuconej otoczki stanowią łącznie około jednego procenta całkowitego budżetu energetycznego wybuchu, co potwierdziła detekcja neutrin z SN 1987A.',
    source: 'https://www.nobelprize.org/prizes/physics/2002/press-release/',
  },
  {
    id: 'C79',
    kind: 'choice',
    category: 'galaxies-cosmology',
    difficulty: 4,
    prompt:
      'Ile mniej więcej czasu po Wielkim Wybuchu nastąpiła epoka rekombinacji przy temperaturze około 3 000 K, gdy powstały obojętne atomy wodoru, a Wszechświat stał się przezroczysty dla fotonów CMB?',
    options: [
      'Około 3 minut po Wielkim Wybuchu',
      'Około 380 tysięcy lat po Wielkim Wybuchu',
      'Około 100 milionów lat po Wielkim Wybuchu',
      'Około 1 miliarda lat po Wielkim Wybuchu',
    ],
    correctIndex: 1,
    explanation:
      'Przez pierwsze około 380 tysięcy lat po Wielkim Wybuchu gorąca plazma rozpraszała światło na swobodnych elektronach niczym gęsta mgła. Dopiero schłodzenie Wszechświata poniżej około 3 000 kelwinów pozwoliło uwięzić elektrony w atomach wodoru, a uwolnione wtedy fotony obserwujemy dziś jako mikrofalowe promieniowanie tła o temperaturze 2,7 kelwina.',
    source:
      'https://www.esa.int/Science_Exploration/Space_Science/Planck/Planck_and_the_cosmic_microwave_background',
  },
  {
    id: 'W43',
    kind: 'what-if',
    category: 'black-holes',
    difficulty: 4,
    prompt:
      'Wytrzymała sonda badawcza opada swobodnie ku horyzontowi zdarzeń supermasywnej czarnej dziury o masie kilku miliardów mas Słońca, zamiast małej czarnej dziury o masie gwiazdowej. Co dzieje się z siłami pływowymi na samym horyzoncie zdarzeń?',
    explanation:
      'Gradient pola grawitacyjnego na horyzoncie zdarzeń jest odwrotnie proporcjonalny do kwadratu masy czarnej dziury, ponieważ promień Schwarzschilda rośnie liniowo z masą. Dlatego przy czarnej dziurze o masie miliardów mas Słońca siły pływowe na samym horyzoncie są znikome i sonda przekracza go nienaruszona, ulegając rozerwaniu dopiero głęboko wewnątrz.',
    source: 'https://science.nasa.gov/universe/black-holes/anatomy/',
    scenario: 'event-horizon',
    options: [
      'Siły pływowe na samym horyzoncie są znikome i sonda przekracza go nienaruszona, ulegając rozerwaniu dopiero głęboko wewnątrz',
      'Siły pływowe na horyzoncie są miliardy razy silniejsze niż przy małej czarnej dziurze i rozrywają atomy już w odległości roku świetlnego',
      'Na horyzoncie każdej czarnej dziury siły pływowe mają identyczną wartość niezależną od jej masy',
      'Supermasywna czarna dziura odpycha sondę siłami pływowymi na zewnątrz i uniemożliwia przekroczenie horyzontu',
    ],
    correctIndex: 0,
    theory:
      'Wbrew intuicji o niszczycielskiej sile spaghettyfikacji decyduje nie samo natężenie grawitacji, lecz różnica przyciągania między bliższym a dalszym końcem spadającego obiektu. Dla czarnej dziury o masie dziesięciu mas Słońca horyzont ma promień około 30 kilometrów, więc siły pływowe rozrywają sondę na długo przed dotarciem do granicy bez powrotu. Tymczasem przy supermasywnej czarnej dziurze o masie rzędu 6,5 miliarda mas Słońca, takiej jak M87*, promień horyzontu sięga niemal 20 miliardów kilometrów. Na tak rozległej granicy różnica przyciągania na długości kilku metrów jest kilkanaście tysięcy razy słabsza niż na powierzchni Ziemi, choć przekroczenie horyzontu nadal bezpowrotnie odcina sondę od reszty Wszechświata.',
  },
  {
    id: 'W44',
    kind: 'what-if',
    category: 'black-holes',
    difficulty: 4,
    prompt:
      'Silnie namagnesowana plazma z dysku akrecyjnego wnika do ergosfery szybko wirującej czarnej dziury Kerra, gdzie czasoprzestrzeń jest przymusowo wleczona wraz z obrotem obiektu. Co dzieje się z liniami pola magnetycznego i energią rotacji czarnej dziury?',
    explanation:
      'Wleczenie układów odniesienia w ergosferze nawija i skręca linie pola magnetycznego, a cały układ działa jak gigantyczna prądnica elektromagnetyczna w procesie Blandforda–Znajeka. Kosztem energii obrotu samej czarnej dziury wzdłuż jej osi rotacji zostają wystrzelone dwa wąskie relatywistyczne dżety plazmy pędzące niemal z prędkością światła.',
    source: 'https://science.nasa.gov/universe/black-holes/anatomy/',
    scenario: 'particle-burst',
    params: { variant: 'pulsar', source: 'black-hole' },
    options: [
      'Pole magnetyczne natychmiast zatrzymuje masę osobliwości i zamienia czarną dziurę w zwykłą gwiazdę ciągu głównego',
      'Cała energia obrotu znika bez emisji promieniowania, a dysk akrecyjny zamarza w nieruchomy pierścień lodu',
      'Skręcane linie pola magnetycznego czerpią energię z obrotu czarnej dziury i wystrzeliwują wzdłuż biegunów relatywistyczne dżety plazmy',
      'Ergosfera ekranuje pole magnetyczne tak, że na zewnątrz horyzontu nie mogą wydostać się żadne cząstki ani fotony',
    ],
    correctIndex: 2,
    theory:
      'Wokół wirującej czarnej dziury ponad horyzontem zdarzeń rozciąga się spłaszczony obszar zwany ergosferą, w którym żaden obiekt nie może pozostać w spoczynku względem odległych gwiazd. Ponieważ ergosfera leży jeszcze na zewnątrz horyzontu zdarzeń, procesy fizyczne zachodzące w tym rejonie mogą przekazywać energię i moment pędu w otwartą przestrzeń. Gdy linie pola magnetycznego z wewnętrznego dysku akrecyjnego przecinają wirującą czasoprzestrzeń, skręcają się w ciasną helisę i przyspieszają naładowane cząstki wzdłuż biegunów. W ten sposób supermasywne czarne dziury potrafią zasilać dżety rozciągające się na setki tysięcy, a nawet miliony lat świetlnych, znacznie dalej niż cała macierzysta galaktyka.',
  },
  {
    id: 'W45',
    kind: 'what-if',
    category: 'galaxies-cosmology',
    difficulty: 4,
    prompt:
      'We Wszechświecie, którego ekspansja przyspiesza pod wpływem ciemnej energii, z bardzo odległej galaktyki położonej poza współczesnym kosmologicznym horyzontem zdarzeń zostaje dziś wyemitowany błysk światła w stronę Drogi Mlecznej. Jaki będzie dalszy los tego sygnału?',
    explanation:
      'Gdy ekspansja przestrzeni przyspiesza, odległość do bardzo dalekich galaktyk rośnie tak szybko, że światło wysłane dziś spoza pewnej granicy, zwanej kosmologicznym horyzontem zdarzeń, nigdy nie zdoła nadrobić tego dystansu. Foton wyemitowany dziś zza tego horyzontu nie dotrze do Drogi Mlecznej nigdy, nawet po nieskończenie długim czasie.',
    source: 'https://science.nasa.gov/dark-energy/',
    scenario: 'expansion',
    options: [
      'Dotrze do Drogi Mlecznej dokładnie po 13,8 miliarda lat wzmocniony do zakresu gamma',
      'Zawróci pod wpływem własnej grawitacji z powrotem do galaktyki macierzystej po miliardzie lat',
      'Przekroczy w próżni lokalną prędkość światła i dogoni Drogę Mleczną dzięki pędowi galaktyki',
      'Nie dotrze do Drogi Mlecznej nigdy, bo przyspieszająca ekspansja przestrzeni powiększa dystans szybciej, niż pokonuje go światło',
    ],
    correctIndex: 3,
    theory:
      'Możliwość oglądania bardzo odległych galaktyk wynika z tego, że rejestrujemy światło wysłane miliardy lat temu, gdy obiekty te znajdowały się znacznie bliżej nas. Odkryta pod koniec lat dziewięćdziesiątych ciemna energia stanowi około 68–70 procent zawartości Wszechświata i od kilku miliardów lat przyspiesza tempo rozszerzania przestrzeni. Tworzy to kosmologiczny horyzont zdarzeń leżący dziś w odległości współporuszającej się około 16–17 miliardów lat świetlnych. Widzimy wprawdzie dawne obrazy galaktyk zza tej granicy, lecz żadne wydarzenie zachodzące w nich dzisiaj nie będzie już nigdy obserwowalne z naszej Galaktyki.',
  },
  {
    id: 'W46',
    kind: 'what-if',
    category: 'exploration',
    difficulty: 4,
    prompt:
      'Sonda poruszająca się po silnie wydłużonej orbicie wokół masywnej planety lub Słońca dysponuje stałym zapasem paliwa zapewniającym określony przyrost prędkości Δv. W którym punkcie orbity odpalenie silnika dostarczy sondzie największego przyrostu energii mechanicznej (efekt Obertha)?',
    explanation:
      'Energia kinetyczna rośnie proporcjonalnie do kwadratu prędkości, dlatego ten sam przyrost prędkości Δv daje tym większy zysk energii mechanicznej, im szybciej porusza się statek w chwili manewru. Odpalenie silnika w perycentrum na dnie studni grawitacyjnej maksymalizuje pracę ciągu i pozwala uzyskać znacznie większą prędkość końcową po ucieczce niż identyczny impuls w apocentrum.',
    source: 'https://science.nasa.gov/learn/basics-of-space-flight/chapter3-4/',
    scenario: 'flyby',
    params: { variant: 'gravity-assist' },
    options: [
      'W najdalszym apocentrum, gdzie sonda leci najwolniej, a przyciąganie ciała centralnego jest najsłabsze',
      'W perycentrum przy maksymalnej prędkości orbitalnej głęboko w studni grawitacyjnej',
      'Dokładnie w połowie małej półosi orbity, bo zysk energii mechanicznej nie zależy od prędkości sondy',
      'Wyłącznie prostopadle do płaszczyzny orbity, ponieważ ciąg styczny do toru nie zmienia energii całkowitej',
    ],
    correctIndex: 1,
    theory:
      'Na pierwszy rzut oka może się wydawać, że ta sama porcja spalonego paliwa przekazuje statkowi kosmicznemu zawsze tyle samo energii użytecznej niezależnie od miejsca na orbicie. W rzeczywistości silnik rakietowy wytwarza określoną zmianę pędu, a moc przekazywana sondzie jest równa iloczynowi siły ciągu i jej chwilowej prędkości, więc ten sam ciąg wykonuje tym większą pracę, im szybciej leci statek. Podczas szybkiego przelotu przez perycentrum wyrzucone do tyłu gazy wylotowe tracą znaczną część swojej prędkości i pozostają głęboko w studni grawitacyjnej ciała centralnego. Zasada zachowania energii sprawia, że ta różnica przechodzi bezpośrednio na sondę, dlatego misje międzyplanetarne wykonują główne manewry ucieczkowe jak najbliżej planety lub Słońca.',
  },
];
