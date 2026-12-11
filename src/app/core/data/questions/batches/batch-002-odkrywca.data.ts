import type { BodyRef, Question } from '../../../questions/question.model';

const SUN: Readonly<BodyRef> = {
  id: 'sun',
  name: 'Słońce',
  kind: 'star',
  radiusKm: 696_340,
  color: '#ffe8a3',
};

export const BATCH_002_ODKRYWCA_QUESTIONS: readonly Question[] = [
  {
    id: 'D21',
    kind: 'distance',
    category: 'solar-system',
    difficulty: 2,
    prompt: 'W jakiej średniej odległości od Słońca krąży otoczony pierścieniami Saturn?',
    explanation:
      'Saturn krąży średnio około 1,43 miliarda kilometrów od Słońca, czyli niemal 9,6 jednostki astronomicznej. Światło słoneczne potrzebuje około 80 minut, aby pokonać tę drogę, a jeden rok na Saturnie trwa ponad 29 ziemskich lat.',
    source: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/saturnfact.html',
    bodies: [
      SUN,
      {
        id: 'saturn',
        name: 'Saturn',
        kind: 'planet',
        radiusKm: 58_232,
        color: '#d8c18c',
      },
    ],
    targetKm: 1_432_000_000,
    scale: { minKm: 100_000_000, maxKm: 10_000_000_000 },
    defaultUnit: 'au',
  },
  {
    id: 'S16',
    kind: 'speed',
    category: 'solar-system',
    difficulty: 2,
    prompt:
      'Z jaką średnią prędkością Merkury — najszybsza planeta Układu Słonecznego — krąży wokół Słońca?',
    explanation:
      'Merkury przemierza swoją orbitę ze średnią prędkością około 47,4 km/s i okrąża Słońce w zaledwie 88 ziemskich dni. Silne przyciąganie bliskiego Słońca sprawia, że porusza się ponad półtora raza szybciej niż Ziemia.',
    source: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/mercuryfact.html',
    preset: 'orbiting-body',
    subject: {
      id: 'mercury',
      name: 'Merkury',
      kind: 'planet',
      radiusKm: 2_440,
      color: '#9c968e',
    },
    centralBody: SUN,
    orbitRadiusKm: 57_909_000,
    targetKmS: 47.36,
    scale: { minKmS: 5, maxKmS: 200 },
    defaultUnit: 'km_s',
  },
  {
    id: 'C59',
    kind: 'choice',
    category: 'solar-system',
    difficulty: 2,
    prompt:
      'Pod lodową skorupą którego z tych księżyców kryje się globalny słony ocean, mogący zawierać więcej wody niż wszystkie oceany Ziemi?',
    options: ['Io', 'Europa', 'Fobos', 'Deimos'],
    correctIndex: 1,
    explanation:
      'Pomiary zaburzeń pola magnetycznego Jowisza wykonane przez sondę Galileo wykazały, że pod lodem jowiszowego księżyca Europy znajduje się warstwa przewodzącej prąd słonej wody. Choć księżyc ten jest mniejszy od ziemskiego Księżyca, jego głęboki ocean może mieścić nawet dwa razy więcej wody niż wszystkie oceany na Ziemi.',
    source: 'https://science.nasa.gov/jupiter/jupiter-moons/europa/europa-facts/',
    showcase: {
      id: 'europa-ocean',
      name: 'Europa',
      kind: 'moon',
      radiusKm: 1_561,
      color: '#c9d7e6',
    },
  },
  {
    id: 'C60',
    kind: 'choice',
    category: 'earth-moon',
    difficulty: 2,
    prompt: 'Jak według wiodącej teorii naukowej powstał ziemski Księżyc około 4,5 miliarda lat temu?',
    options: [
      'Został przechwycony w całości z pasa komet za orbitą Neptuna',
      'Oderwał się od spokojnie stygnącej skorupy oceanicznej Ziemi',
      'Uformował się z odłamków po zderzeniu młodej Ziemi z obiektem wielkości Marsa',
      'Wygasł z małej gwiazdy towarzyszącej niegdyś młodemu Słońcu',
    ],
    correctIndex: 2,
    explanation:
      'Próbki skał przywiezione przez misje Apollo mają niemal identyczny skład izotopowy jak płaszcz Ziemi i noszą ślady dawnego oceanu magmy. Wskazuje to, że Księżyc uformował się z rozgrzanych szczątków wyrzuconych na orbitę po potężnym zderzeniu młodej Ziemi z protoplanetą wielkości Marsa.',
    source: 'https://science.nasa.gov/moon/formation/',
    showcase: {
      id: 'moon-origin',
      name: 'Księżyc',
      kind: 'moon',
      radiusKm: 1_737,
      color: '#a8acb5',
    },
  },
  {
    id: 'C61',
    kind: 'choice',
    category: 'earth-moon',
    difficulty: 2,
    prompt:
      'Dlaczego podczas całkowitego zaćmienia Księżyca jego tarcza nie znika zupełnie, lecz przybiera miedzianoczerwoną barwę?',
    options: [
      'Atmosfera Ziemi rozprasza światło niebieskie i przepuszcza oraz ugina czerwone promienie ku Księżycowi',
      'W cieniu Ziemi księżycowe skały zaczynają świecić własnym ciepłem wulkanicznym',
      'Pył na powierzchni Księżyca odbija światło sąsiedniego Marsa zamiast Słońca',
      'Korona słoneczna podczas pełni wysyła wyłącznie promieniowanie o barwie czerwonej',
    ],
    correctIndex: 0,
    explanation:
      'Gdy Księżyc wchodzi w cień Ziemi, oświetla go jedynie światło słoneczne przechodzące wcześniej przez ziemską atmosferę. Powietrze silnie rozprasza krótkie fale niebieskie i przepuszcza dłuższe promienie czerwone oraz pomarańczowe, jakby rzutowało na Księżyc wszystkie ziemskie zachody Słońca naraz.',
    source: 'https://science.nasa.gov/moon/eclipses/',
    showcase: {
      id: 'blood-moon',
      name: 'Księżyc w zaćmieniu',
      kind: 'moon',
      radiusKm: 1_737,
      color: '#b84a32',
    },
  },
  {
    id: 'C62',
    kind: 'choice',
    category: 'exploration',
    difficulty: 2,
    prompt:
      'W jakim zakresie promieniowania obserwuje głównie Kosmiczny Teleskop Jamesa Webba, aby zaglądać przez obłoki pyłu i badać najdalsze galaktyki?',
    options: [
      'W promieniowaniu rentgenowskim',
      'W falach radiowych o metrowej długości',
      'W wysokoenergetycznym promieniowaniu gamma',
      'W podczerwieni',
    ],
    correctIndex: 3,
    explanation:
      'Dłuższe fale podczerwone łatwiej przenikają przez gęste obłoki kosmicznego pyłu, które zasłaniają młode gwiazdy i planety w świetle widzialnym. Dodatkowo rozszerzanie się Wszechświata rozciąga światło najdalszych, najstarszych galaktyk właśnie do zakresu podczerwieni.',
    source: 'https://science.nasa.gov/mission/webb/faqs-full/',
    showcase: {
      id: 'jwst-infrared',
      name: 'Teleskop Webba',
      kind: 'spacecraft',
      radiusKm: 0.01,
      color: '#e5b84b',
    },
  },
  {
    id: 'C63',
    kind: 'choice',
    category: 'exploration',
    difficulty: 2,
    prompt:
      'Jak nazywał się niewielki wiropłat NASA, który w kwietniu 2021 roku wykonał pierwszy w historii kontrolowany lot silnikowy na innej planecie?',
    options: ['Perseverance', 'Ingenuity', 'Sojourner', 'Curiosity'],
    correctIndex: 1,
    explanation:
      'Wiropłat Ingenuity dotarł na Marsa podwieszony pod łazikiem Perseverance i 19 kwietnia 2021 roku wzbił się w niezwykle rzadką marsjańską atmosferę. Zaprojektowany jako krótki test na pięć lotów, wykonał ostatecznie aż 72 przeloty w ciągu niemal trzech lat pracy.',
    source: 'https://science.nasa.gov/mission/mars-2020-perseverance/ingenuity-mars-helicopter/',
    showcase: {
      id: 'ingenuity-mars',
      name: 'Ingenuity',
      kind: 'probe',
      radiusKm: 0.001,
      color: '#d9dde6',
    },
  },
  {
    id: 'C64',
    kind: 'choice',
    category: 'exploration',
    difficulty: 2,
    prompt:
      'Dlaczego astronauci na Międzynarodowej Stacji Kosmicznej unoszą się w stanie nieważkości, choć grawitacja Ziemi ma tam wciąż około 90% wartości z powierzchni?',
    options: [
      'Stacja wraz z załogą nieustannie spada swobodnie wokół Ziemi z tą samą prędkością orbitalną',
      'Metalowy kadłub stacji całkowicie ekranuje i blokuje pole grawitacyjne Ziemi',
      'Na wysokości 400 kilometrów przyciąganie Księżyca dokładnie równoważy przyciąganie Ziemi',
      'Próżnia kosmiczna wypycha wszystkie obiekty do góry podobnie jak woda wypycha korek',
    ],
    correctIndex: 0,
    explanation:
      'Na wysokości około 400 kilometrów przyciąganie Ziemi jest tylko o dziesięć procent słabsze niż na powierzchni, więc grawitacja wcale tam nie znika. Stacja pędzi jednak poziomo tak szybko, że zakrzywienie jej ciągłego spadania pokrywa się z krzywizną Ziemi, a załoga spada razem z nią i odczuwa nieważkość.',
    source: 'https://www.nasa.gov/learning-resources/for-kids-and-students/what-is-microgravity-2/',
    showcase: {
      id: 'iss-freefall',
      name: 'ISS',
      kind: 'spacecraft',
      radiusKm: 0.05,
      color: '#d9e2ec',
    },
  },
  {
    id: 'C65',
    kind: 'choice',
    category: 'stars',
    difficulty: 2,
    prompt: 'Ile wynosi w przybliżeniu temperatura widocznej powierzchni Słońca, czyli jego fotosfery?',
    options: [
      'Około 1 200°C',
      'Około 150 000°C',
      'Około 5 500°C',
      'Około 15 milionów °C',
    ],
    correctIndex: 2,
    explanation:
      'Widoczna z Ziemi warstwa plazmy zwana fotosferą jest stosunkowo chłodna i osiąga około 5 500 stopni Celsjusza. Dla porównania w jądrze Słońca temperatura sięga 15 milionów stopni Celsjusza, a zewnętrzna korona rozgrzewa się ponownie aż do około dwóch milionów stopni.',
    source: 'https://science.nasa.gov/sun/facts/',
    showcase: {
      id: 'sun-photosphere',
      name: 'Słońce',
      kind: 'star',
      radiusKm: 696_340,
      color: '#ffe8a3',
    },
  },
  {
    id: 'C66',
    kind: 'choice',
    category: 'stars',
    difficulty: 2,
    prompt: 'Czym dokładnie w astronomii jest jeden rok świetlny?',
    options: [
      'Czasem, po którym światło ze Słońca dociera do granic Układu Słonecznego',
      'Średnim czasem życia niewielkiej gwiazdy podobnej do Słońca',
      'Okresem jednego pełnego obrotu Drogi Mlecznej wokół własnej osi',
      'Jednostką odległości równą około 9,46 biliona kilometrów pokonywanych przez światło w rok',
    ],
    correctIndex: 3,
    explanation:
      'Choć w nazwie występuje słowo „rok”, rok świetlny mierzy w astronomii odległość, a nie upływ czasu. Światło pędzi w próżni z prędkością blisko 300 000 kilometrów na sekundę, więc w ciągu jednego roku przebywa około 9,46 biliona kilometrów.',
    source: 'https://science.nasa.gov/exoplanets/what-is-a-light-year/',
  },
  {
    id: 'C67',
    kind: 'choice',
    category: 'galaxies-cosmology',
    difficulty: 2,
    prompt:
      'Jaka obserwacja ruchu gwiazd na obrzeżach galaktyk spiralnych przekonała astronomów w latach 70. XX wieku o istnieniu ciemnej materii?',
    options: [
      'Zewnętrzne gwiazdy zatrzymują się całkowicie na krawędzi dysku galaktycznego',
      'Zewnętrzne gwiazdy krążą zbyt szybko, by utrzymała je grawitacja samej widzialnej materii',
      'Wszystkie gwiazdy na obrzeżach poruszają się w stronę przeciwną niż środek galaktyki',
      'Gwiazdy w ramionach spiralnych gasną za każdym razem, gdy mijają obłok ciemnej materii',
    ],
    correctIndex: 1,
    explanation:
      'Pomiary Very Rubin pokazały, że gwiazdy na dalekich obrzeżach galaktyk spiralnych poruszają się niemal tak szybko jak te położone znacznie bliżej środka. Gdyby przyciągała je wyłącznie widoczna materia gwiazd i gazu, uciekłyby w przestrzeń międzygalaktyczną, co dowodzi istnienia masywnego halo ciemnej materii.',
    source: 'https://science.nasa.gov/dark-matter/',
    showcase: {
      id: 'dark-matter-galaxy',
      name: 'Galaktyka spiralna',
      kind: 'galaxy',
      radiusKm: 5e17,
      color: '#8fb4ff',
    },
  },
  {
    id: 'C68',
    kind: 'choice',
    category: 'black-holes',
    difficulty: 2,
    prompt:
      'Skąd pochodzi jasne światło i promieniowanie rentgenowskie z otoczenia aktywnych czarnych dziur, skoro zza horyzontu zdarzeń nic nie ucieka?',
    options: [
      'Z wirującego dysku akrecyjnego i korony gazu rozgrzanego przed horyzontem zdarzeń',
      'Z reakcji syntezy jądrowej zachodzących w stałej skorupie czarnej dziury',
      'Z odbicia światła sąsiednich galaktyk od idealnie lustrzanej powierzchni osobliwości',
      'Z zamarzniętych komet spalających się wewnątrz samego środka czarnej dziury',
    ],
    correctIndex: 0,
    explanation:
      'Sama czarna dziura nie emituje ani nie odbija światła, lecz opadający ku niej gaz tworzy płaski, błyskawicznie wirujący dysk akrecyjny. Silne ściskanie i tarcie rozgrzewają tę materię jeszcze przed horyzontem zdarzeń tak bardzo, że świeci od podczerwieni aż po promieniowanie rentgenowskie.',
    source: 'https://science.nasa.gov/universe/black-holes/anatomy/',
    showcase: {
      id: 'accretion-bh',
      name: 'Aktywna czarna dziura',
      kind: 'black-hole',
      radiusKm: 40,
      color: '#f28b38',
    },
  },
  {
    id: 'C69',
    kind: 'choice',
    category: 'black-holes',
    difficulty: 2,
    prompt:
      'Dzięki czemu astronomowie odkryli większość znanych dotychczas czarnych dziur o masie gwiazdowej w Drodze Mlecznej?',
    options: [
      'Dzięki bezpośrednim przelotom sond kosmicznych tuż obok ich horyzontów zdarzeń',
      'Dzięki regularnym błyskom zielonego światła wysyłanym z ich biegunów magnetycznych',
      'Dzięki cieniom rzucanym przez nie na tarczę Słońca podczas corocznych tranzytów',
      'Dzięki obserwacji układów podwójnych, w których czarna dziura oddziałuje z sąsiednią gwiazdą',
    ],
    correctIndex: 3,
    explanation:
      'Samotne czarne dziury bez otaczającego gazu są niezwykle trudne do wypatrzenia, mimo że w samej Drodze Mlecznej mogą krążyć ich dziesiątki milionów. Większość znanych czarnych dziur o masie gwiazdowej zdradziła swoją obecność w układach podwójnych, ściągając gaz z sąsiedniej gwiazdy lub kołysząc nią swoją grawitacją.',
    source: 'https://science.nasa.gov/universe/black-holes/types/',
    showcase: {
      id: 'binary-stellar-bh',
      name: 'Czarna dziura gwiazdowa',
      kind: 'black-hole',
      radiusKm: 25,
      color: '#e07a35',
    },
  },
  {
    id: 'W33',
    kind: 'what-if',
    category: 'solar-system',
    difficulty: 2,
    prompt:
      'Lodowy księżyc Saturna Enceladus jest nieustannie rozgrzewany pływowo od wewnątrz, a w pobliżu jego południowego bieguna biegną głębokie szczeliny w skorupie. Co dzieje się z wodą z jego podlodowego oceanu?',
    explanation:
      'W pobliżu południowego bieguna Enceladusa ze szczelin w lodowej skorupie tryskają w przestrzeń nieustanne gejzery pary wodnej i drobinek lodu. Większość wyrzuconego materiału opada z powrotem jak świeży śnieg, a reszta ucieka z księżyca i buduje rozległy pierścień E wokół Saturna.',
    source: 'https://science.nasa.gov/saturn/moons/enceladus/',
    scenario: 'particle-burst',
    params: { variant: 'water-vacuum' },
    options: [
      'Zastyga w nieruchomą czapę bazaltowej lawy pokrywającą cały równik księżyca',
      'Paruje do gęstej, gorącej atmosfery tworzącej tropikalne deszcze na powierzchni',
      'Tryska w kosmos jako pióropusze pary wodnej i drobinek lodu zasilające pierścień E Saturna',
      'Spływa rzekami na biegun północny i zamienia księżyc w skalistą planetoidę bez lodu',
    ],
    correctIndex: 2,
    theory:
      'Enceladus ma zaledwie około 500 kilometrów średnicy, ale jego powierzchnia odbija niemal całe światło słoneczne i należy do najbielszych w Układzie Słonecznym. Przyciąganie Saturna i sąsiedniego księżyca Dione lekko wygina jego wnętrze, wytwarzając ciepło utrzymujące pod lodem globalny ocean ciekłej wody. W 2005 roku sonda Cassini odkryła nad jego południowym biegunem pióropusze wody wyrzucane z prędkością około 400 metrów na sekundę i kilkakrotnie przez nie przeleciała. Analiza próbek ujawniła w nich sole, związki organiczne i drobinki krzemionki wskazujące na gorące źródła hydrotermalne na dnie oceanu.',
  },
  {
    id: 'W34',
    kind: 'what-if',
    category: 'exploration',
    difficulty: 2,
    prompt:
      'Sonda wystrzelona z Ziemi ma wejść na orbitę wokół bliskiego Słońcu Merkurego, ale pędzi zbyt szybko, by wyhamować wyłącznie własnymi silnikami. Co dają jej zaplanowane po drodze bliskie przeloty obok Wenus i Merkurego?',
    explanation:
      'Asysta grawitacyjna potrafi nie tylko rozpędzać sondy lecące ku zewnętrznym planetom, ale też odbierać im pęd przy podróży w stronę Słońca. Przelatując z odpowiedniej strony Wenus i Merkurego, sonda przekazuje planetom część swojej energii orbitalnej i oszczędza ogromne ilości paliwa przed wejściem na orbitę.',
    source: 'https://science.nasa.gov/mission/messenger/',
    scenario: 'flyby',
    params: { variant: 'gravity-assist', primary: 'venus' },
    options: [
      'Rozpędzają sondę ponad prędkość ucieczki z Układu Słonecznego i wyrzucają ją ku Jowiszowi',
      'Pozwalają oddać planetom część energii orbitalnej i stopniowo wyhamować przy małym zużyciu paliwa',
      'Uzupełniają zbiorniki sondy gazem pobieranym bezpośrednio z górnych chmur Wenus',
      'Zatrzymują sondę nieruchomo w punkcie równowagi dokładnie w połowie drogi do Słońca',
    ],
    correctIndex: 1,
    theory:
      'Wbrew intuicji lot z Ziemi do bliskiego Słońcu Merkurego wymaga większej zmiany prędkości niż wyprawa w okolice Jowisza. Startując z Ziemi, sonda dziedziczy jej prędkość orbitalną wynoszącą prawie 30 kilometrów na sekundę, a spadając w stronę Słońca rozpędza się jeszcze bardziej. Gdyby próbowała wyhamować przy Merkurym wyłącznie za pomocą silników rakietowych, paliwo zajęłoby niemal całą masę statku. Dlatego sonda MESSENGER wykonała po drodze aż sześć przelotów obok Ziemi, Wenus i samego Merkurego, stopniowo wytracając prędkość aż do udanego wejścia na orbitę w 2011 roku.',
  },
  {
    id: 'W35',
    kind: 'what-if',
    category: 'earth-moon',
    difficulty: 2,
    prompt:
      'Szybki obrót Ziemi sprawia, że pływowe wybrzuszenie oceanów nieznacznie wyprzedza Księżyc na jego orbicie i ciągnie go grawitacyjnie do przodu. Jak ten proces zmienia układ Ziemia–Księżyc na przestrzeni milionów lat?',
    explanation:
      'Wyprzedzające wybrzuszenie oceanów nieustannie przekazuje Księżycowi energię z ruchu obrotowego Ziemi, przesuwając go na coraz wyższą orbitę. Pomiary laserowe z użyciem zwierciadeł pozostawionych przez misje Apollo pokazują, że Księżyc oddala się o około 3,8 centymetra rocznie, a ziemska doba powoli rośnie.',
    source: 'https://science.nasa.gov/moon/formation/',
    scenario: 'orbit-change',
    params: { variant: 'tidal-shift' },
    options: [
      'Księżyc oddala się o około 3,8 centymetra rocznie, a doba na Ziemi stopniowo się wydłuża',
      'Księżyc co roku zbliża się do Ziemi, a nasza planeta wiruje coraz szybciej',
      'Orbita Księżyca pozostaje niezmienna, lecz oceany przestają tworzyć jakiekolwiek przypływy',
      'Księżyc zaczyna obracać się wokół własnej osi dziesięć razy na dobę w przeciwną stronę',
    ],
    correctIndex: 0,
    theory:
      'Ponieważ Ziemia obraca się wokół własnej osi znacznie szybciej, niż Księżyc okrąża naszą planetę, tarcie oceanów o dno morskie unosi falę przypływu nieco przed linię łączącą oba ciała. Ta przesunięta masa wody działa jak delikatny hol grawitacyjny, który stale przyspiesza ruch Księżyca i powiększa promień jego orbity. Jednocześnie Ziemia płaci za ten proces spowalnianiem własnego obrotu, przez co w skali setek milionów lat doba staje się zauważalnie dłuższa. Zwierciadła ustawione na Księżycu przez astronautów pozwalają dziś mierzyć tę ucieczkę z dokładnością do milimetrów za pomocą impulsów laserowych z Ziemi.',
  },
  {
    id: 'W36',
    kind: 'what-if',
    category: 'black-holes',
    difficulty: 2,
    prompt:
      'Samotna, niewidoczna czarna dziura przemierzająca Drogę Mleczną przechodzi dokładnie na linii widzenia pomiędzy Ziemią a odległą gwiazdą tła. Co zarejestrują wtedy teleskopy?',
    explanation:
      'Zamiast zasłonić gwiazdę tła jak ciemna tarcza, silne pole grawitacyjne czarnej dziury zakrzywia przestrzeń i działa jak soczewka skupiająca światło. Odległa gwiazda na wiele tygodni wyraźnie jaśnieje, a minimalne przesunięcie jej pozornej pozycji pozwala obliczyć masę niewidocznego obiektu.',
    source:
      'https://science.nasa.gov/missions/hubble/hubble-determines-mass-of-isolated-black-hole-roaming-our-milky-way-galaxy/',
    scenario: 'lensing',
    params: { lens: 'black-hole' },
    options: [
      'Odległa gwiazda zgaśnie bezpowrotnie, bo czarna dziura pochłonie całe jej światło w Galaktyce',
      'Na niebie pojawi się trwała mgławica świecąca na zielono w miejscu przelotu czarnej dziury',
      'Gwiazda tła zostanie wyrzucona ze swojej galaktyki pomimo tysięcy lat świetlnych dystansu',
      'Grawitacja czarnej dziury ugnie i skupi promienie, przejściowo wzmacniając blask odległej gwiazdy',
    ],
    correctIndex: 3,
    theory:
      'Samotna czarna dziura przemierzająca przestrzeń międzygwiazdową nie ma sąsiedniej gwiazdy ani jasnego dysku gazu, więc pozostaje zupełnie ciemna. Gdy jednak przypadkowo ustawi się dokładnie przed daleką gwiazdą tła, jej grawitacja ugina biegnące obok promienie świetlne w zjawisku zwanym mikrosoczewkowaniem grawitacyjnym. Dla teleskopów na Ziemi i w kosmosie wygląda to jak powolne, symetryczne pojaśnienie odległej gwiazdy trwające nawet ponad dwieście dni bez zmiany jej barwy. Właśnie tą metodą Kosmiczny Teleskop Hubble’a pozwolił po raz pierwszy wyznaczyć masę swobodnie wędrującej czarnej dziury oddalonej o około pięć tysięcy lat świetlnych.',
  },
  {
    id: 'W37',
    kind: 'what-if',
    category: 'galaxies-cosmology',
    difficulty: 2,
    prompt:
      'Dwie bogate w gaz i pył galaktyki spiralne zbliżają się do siebie i zaczynają się przenikać pod wpływem wzajemnej grawitacji. Co dzieje się z ich rozległymi obłokami gazu, zanim uformuje się wspólna galaktyka?',
    explanation:
      'Choć pojedyncze gwiazdy są od siebie tak daleko, że mijają się bez zderzeń, rozległe obłoki międzygwiazdowego gazu gwałtownie na siebie wpadają i ulegają sprężeniu. Wywołuje to burzliwą falę narodzin milionów gorących, młodych gwiazd, podczas gdy siły pływowe wyciągają w przestrzeń długie świetliste ogony.',
    source:
      'https://science.nasa.gov/mission/hubble/science/science-highlights/galaxy-details-and-mergers/',
    scenario: 'galaxy-merger',
    options: [
      'Cały gaz natychmiast zamarza w bryły lodu i opada poza obręb obu galaktyk',
      'Obłoki gazu zderzają się i sprężają, wyzwalając gwałtowną falę narodzin milionów nowych gwiazd',
      'Gaz przenika przez siebie bez żadnych zmian i całkowicie hamuje powstawanie nowych gwiazd',
      'Wszystkie gwiazdy obu galaktyk zderzają się czołowo, zamieniając dyski w jedną czarną dziurę',
    ],
    correctIndex: 1,
    theory:
      'Kosmiczne zderzenia galaktyk trwają setki milionów lat i przebiegają jak powolny taniec rzeźbiony przez wzajemną grawitację. Rozległe chmury wodoru i pyłu z obu dysków zderzają się ze sobą, tworząc fale uderzeniowe, w których masowo zapadają się tysiące nowych gromad gwiazdowych. Słynnym przykładem takiego gwiezdnego fajerwerku są Galaktyki Czułki, zawdzięczające nazwę dwóm długim ogonom gwiazd i gazu wyrwanym przez siły pływowe. Gdy po setkach milionów lat zapasy wolnego gazu się wyczerpią, obie spirale zlewają się zazwyczaj w spokojniejszą galaktykę eliptyczną.',
  },
  {
    id: 'W38',
    kind: 'what-if',
    category: 'solar-system',
    difficulty: 2,
    prompt:
      'Obiekt wyrzucony dawno temu z obcego układu planetarnego, taki jak 1I/‘Oumuamua, wpada w pobliże Słońca z prędkością większą od słonecznej prędkości ucieczki. Jak zakończy się jego wizyta?',
    explanation:
      'Przy tak dużej prędkości przyciąganie Słońca nie jest w stanie zatrzymać przybysza na zamkniętej, eliptycznej orbicie wokół naszej gwiazdy. Grawitacja jedynie ugina jego tor lotu i obiekt przelatuje przez Układ Słoneczny tylko raz po otwartej krzywej hiperbolicznej, po czym wraca między gwiazdy.',
    source: 'https://science.nasa.gov/solar-system/comets/oumuamua/',
    scenario: 'flyby',
    params: { variant: 'comet' },
    options: [
      'Wejdzie na kołową orbitę pomiędzy Marsem a Jowiszem i pozostanie tam na stałe',
      'Wyhamuje tuż nad fotosferą Słońca i stanie się nową planetą wewnętrzną',
      'Słońce zakrzywi jego tor, ale gość przemknie po otwartej trajektorii hiperbolicznej i opuści nasz układ',
      'Zatrzyma się w Obłoku Oorta i co kilkadziesiąt lat będzie regularnie wracał jak kometa Halleya',
    ],
    correctIndex: 2,
    theory:
      'Planetoidy i komety narodzone w naszym układzie krążą po zamkniętych elipsach, ponieważ ich prędkość jest mniejsza od słonecznej prędkości ucieczki. W październiku 2017 roku teleskop Pan-STARRS1 na Hawajach wypatrzył pierwszy potwierdzony obiekt spoza Układu Słonecznego, nazwany 1I/‘Oumuamua. Ten niezwykle wydłużony przybysz przemknął wcześniej blisko Słońca z prędkością ponad 87 kilometrów na sekundę i pod ostrym kątem przeciął płaszczyznę orbit planet. Jego otwarta, hiperboliczna trajektoria dowiodła pochodzenia spoza Układu Słonecznego: obiekt mógł wędrować przez Drogę Mleczną setki milionów lat i nigdy już do Słońca nie powróci.',
  },
];
