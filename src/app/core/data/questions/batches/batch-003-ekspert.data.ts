import type { Question } from '../../../questions/question.model';

export const BATCH_003_EKSPERT_QUESTIONS: readonly Question[] = [
  {
    id: 'C70',
    kind: 'choice',
    category: 'black-holes',
    difficulty: 3,
    prompt:
      'Ile mas Słońca liczy supermasywna czarna dziura Sagittarius A* w centrum Drogi Mlecznej, wyznaczona z wieloletnich obserwacji orbit pobliskich gwiazd?',
    options: [
      'Około 40 mas Słońca',
      'Około 4 tysięcy mas Słońca',
      'Około 4 milionów mas Słońca',
      'Około 40 miliardów mas Słońca',
    ],
    correctIndex: 2,
    explanation:
      'Pomiary wieloletnich orbit gwiazd krążących tuż przy centrum Drogi Mlecznej, w tym gwiazdy S2, wykazały, że Sagittarius A* ma masę około 4 milionów mas Słońca.       Cała ta masa jest skupiona w obszarze nie większym niż nasz Układ Słoneczny, a odkrycie tego obiektu przyniosło Reinhardowi Genzelowi i Andrei Ghez Nagrodę Nobla z fizyki w 2020 roku.',
          source: 'https://www.nobelprize.org/prizes/physics/2020/press-release/',
    showcase: {
      id: 'sgr-a-mass',
      name: 'Sagittarius A*',
      kind: 'black-hole',
      radiusKm: 12_000_000,
      color: '#e68a3e',
    },
  },
  {
    id: 'C71',
    kind: 'choice',
    category: 'black-holes',
    difficulty: 3,
    prompt:
      'Czym w rzeczywistości są kwazary — jedne z najjaśniejszych trwałych źródeł promieniowania obserwowanych w odległym Wszechświecie?',
    options: [
      'Aktywnymi jądrami odległych galaktyk zasilanymi przez supermasywne czarne dziury pochłaniające materię',
      'Pojedynczymi hiperolbrzymami z wczesnego Wszechświata zbudowanymi wyłącznie z ciemnej materii',
      'Gromadami młodych pulsarów zderzających się jednocześnie w ramionach Drogi Mlecznej',
      'Pozostałościami po wybuchach planet gazowych krążących wokół białych karłów',
    ],
    correctIndex: 0,
    explanation:
      'Kwazary to niezwykle jasne, aktywne jądra odległych galaktyk, w których supermasywne czarne dziury gwałtownie pochłaniają otaczający gaz i pył. Rozgrzany dysk akrecyjny potrafi świecić tysiące razy jaśniej niż wszystkie gwiazdy całej Drogi Mlecznej razem wzięte.',
    source: 'https://esahubble.org/wordbank/quasar/',
    showcase: {
      id: 'quasar-core',
      name: 'Kwazar',
      kind: 'black-hole',
      radiusKm: 50_000_000,
      color: '#ff9e44',
    },
  },
  {
    id: 'C72',
    kind: 'choice',
    category: 'stars',
    difficulty: 3,
    prompt:
      'Jaka właściwość pulsujących gwiazd zmiennych zwanych cefeidami pozwoliła astronomom użyć ich jako „świec standardowych” do pomiaru odległości międzygalaktycznych?',
    options: [
      'Wszystkie cefeidy mają identyczną temperaturę powierzchni niezależnie od masy i wieku',
      'Ścisła zależność między okresem ich pulsacji a rzeczywistą jasnością absolutną',
      'Wybuchają dokładnie co sto lat z taką samą energią jak supernowe typu Ia',
      'Emitują wyłącznie jedną wąską linię radiową niepochłanianą przez pył kosmiczny',
    ],
    correctIndex: 1,
    explanation:
      'W 1912 roku Henrietta Swan Leavitt wykazała, że im wolniej pulsuje cefeida, tym większa jest jej rzeczywista moc promieniowania. Porównując tę jasność absolutną z jasnością obserwowaną na niebie, Edwin Hubble wyznaczył odległości do innych galaktyk, co doprowadziło go do odkrycia ekspansji Wszechświata.',
    source: 'https://science.nasa.gov/dark-energy/',
    showcase: {
      id: 'cepheid-star',
      name: 'Cefeida',
      kind: 'star',
      radiusKm: 30_000_000,
      color: '#ffd984',
    },
  },
  {
    id: 'C73',
    kind: 'choice',
    category: 'solar-system',
    difficulty: 3,
    prompt:
      'Jakie źródło energii utrzymuje setki czynnych wulkanów na księżycu Jowisza Io, czyniąc go najbardziej aktywnym wulkanicznie ciałem w Układzie Słonecznym?',
    options: [
      'Ciepło z rozpadu ciężkich pierwiastków promieniotwórczych dostarczanych przez wiatr słoneczny',
      'Ciągłe bombardowanie powierzchni przez lodowe odłamki z głównych pierścieni Jowisza',
      'Spalanie gęstych jezior metanu w tlenowej atmosferze księżyca',
      'Tarcie pływowe we wnętrzu wywołane grawitacją Jowisza oraz rezonansem z Europą i Ganimedesem',
    ],
    correctIndex: 3,
    explanation:
      'Rezonans orbitalny z sąsiednimi księżycami Europą i Ganimedesem utrzymuje lekko eliptyczną orbitę Io wokół potężnego Jowisza. Zmienne siły pływowe unoszą i opuszczają skalną skorupę księżyca nawet o 100 metrów, a tarcie wewnętrzne topi skały i zasila setki czynnych wulkanów.',
    source: 'https://science.nasa.gov/jupiter/jupiter-moons/io/facts/',
    showcase: {
      id: 'io-volcanic',
      name: 'Io',
      kind: 'moon',
      radiusKm: 1_822,
      color: '#e6c34a',
    },
  },
  {
    id: 'C74',
    kind: 'choice',
    category: 'exploration',
    difficulty: 3,
    prompt:
      'Czym w układzie dwóch masywnych ciał różnią się trójkątne punkty Lagrange’a L4 i L5 od współliniowych punktów L1, L2 i L3 wykorzystywanych przez teleskopy kosmiczne?',
    options: [
      'W punktach L4 i L5 całkowicie znika pole grawitacyjne obu ciał, natomiast w L1–L3 jest ono podwójne',
      'Punkty L4 i L5 leżą zawsze wewnątrz atmosfery mniejszego ciała, a L1–L3 poza Układem Słonecznym',
      'Punkty L4 i L5 są punktami równowagi stabilnej gromadzącymi planetoidy trojańskie, a L1–L3 wymagają korekt orbity',
      'Do punktów L4 i L5 nie dociera światło słoneczne, dlatego służą wyłącznie do chłodzenia teleskopów podczerwonych',
    ],
    correctIndex: 2,
    explanation:
      'Punkty L1, L2 i L3 leżą na linii łączącej oba masywne ciała i są niestabilne, dlatego sondy kosmiczne w ich pobliżu muszą regularnie korygować orbitę mniej więcej co kilka tygodni. Punkty L4 i L5 tworzą z dwoma dużymi masami trójkąty równoboczne i przy odpowiednim stosunku mas zapewniają stabilną równowagę, gromadząc tysiące planetoid trojańskich.',
    source: 'https://science.nasa.gov/solar-system/resources/faq/what-are-lagrange-points/',
  },
  {
    id: 'W39',
    kind: 'what-if',
    category: 'black-holes',
    difficulty: 3,
    prompt:
      'Dwa zwarte obiekty — na przykład gwiazdowe czarne dziury albo gwiazdy neutronowe — krążą wokół wspólnego środka masy w próżni bez otaczającego gazu. Jak zachowuje się ich orbita na przestrzeni milionów lat?',
    explanation:
      'Zgodnie z ogólną teorią względności przyspieszające w ruchu orbitalnym zwarte masy nieustannie wypromieniowują fale grawitacyjne unoszące energię i moment pędu układu. Utrata energii orbitalnej sprawia, że oba obiekty przez miliony lat powoli zbliżają się po spirali i krążą coraz szybciej aż do nieuchronnego zderzenia.',
    source: 'https://www.ligo.caltech.edu/page/gw-sources',
    scenario: 'binary-merger',
    params: { variant: 'bh-bh' },
    options: [
      'Orbita zacieśnia się po spirali wskutek emisji fal grawitacyjnych unoszących energię orbitalną układu',
      'W próżni bez tarcia gazu oba obiekty zachowują identyczny dystans przez nieskończenie długi czas',
      'Ciśnienie fal grawitacyjnych odpycha składniki od siebie aż do rozerwania układu podwójnego',
      'Oba obiekty zatrzymują ruch orbitalny w miejscu i zawisają nieruchomo w stałej odległości',
    ],
    correctIndex: 0,
    theory:
      'Nawet w idealnej próżni ciasny układ dwóch gwiazd neutronowych lub czarnych dziur nie pozostaje na wiecznej, niezmiennej orbicie. Każde z tych masywnych ciał rytmicznie zakrzywia czasoprzestrzeń, wysyłając na zewnątrz zmarszczki grawitacyjne kosztem własnej energii orbitalnej. W odkrytym w 1974 roku układzie podwójnym pulsara Hulse’a–Taylora zmierzono, że orbita kurczy się o około 3,5 metra rocznie dokładnie tak, jak przewidują równania Einsteina. Im mniejszy staje się dystans między składnikami, tym szybciej krążą i tym silniej promieniują, co w ostatnich ułamkach sekundy kończy się gwałtowną kolizją.',
  },
  {
    id: 'W40',
    kind: 'what-if',
    category: 'stars',
    difficulty: 3,
    prompt:
      'W młodej gwieździe neutronowej typu magnetar pole magnetyczne tysiąc razy silniejsze niż w typowym pulsarze napina sztywną skorupę aż do jej nagłego pęknięcia. Co wydarzy się bezpośrednio po takim „trzęsieniu gwiazdy”?',
    explanation:
      'Pole magnetyczne magnetara jest około tysiąca razy silniejsze niż w typowym pulsarze i jest sztywno sprzężone z napiętą skorupą gwiazdy neutronowej. Nagłe pęknięcie skorupy wywołuje gwałtowną przebudowę pola magnetycznego i gigantyczny rozbłysk promieniowania gamma oraz rentgenowskiego.',
    source: 'https://imagine.gsfc.nasa.gov/science/objects/neutron_stars1.html',
    scenario: 'particle-burst',
    params: { variant: 'pulsar' },
    options: [
      'Gwiazda neutronowa rozpręża się z powrotem w chłodnego czerwonego nadolbrzyma o rozmiarach orbity Marsa',
      'Pole magnetyczne całkowicie zanika, a gwiazda zamienia się w lodową planetę swobodną',
      'Przebudowa pola magnetycznego wyzwala potężny rozbłysk gamma i rentgenowski przewyższający wieloletnią emisję Słońca',
      'Skorupa oddziela się łagodnie od jądra i tworzy spokojną mgławicę planetarną świecącą w podczerwieni',
    ],
    correctIndex: 2,
    theory:
      'Magnetary to rzadka odmiana młodych gwiazd neutronowych, których pola magnetyczne przewyższają ziemskie pole biliony, a nawet biliardy razy. Tak potężne naprężenia magnetyczne odkształcają sztywną, kilometrowej grubości skorupę gwiazdy aż do jej gwałtownego pęknięcia zwanego trzęsieniem gwiazdy. Powstała fala wstrząsowa wprawia w drgania linie pola magnetycznego i wyrzuca oślepiający impuls wysokoenergetycznych fotonów. Podczas rekordowego rozbłysku magnetara SGR 1806-20 w zaledwie jedną dziesiątą sekundy uwolniło się więcej energii, niż Słońce wypromieniowuje przez 100 tysięcy lat.',
  },
  {
    id: 'W41',
    kind: 'what-if',
    category: 'earth-moon',
    difficulty: 3,
    prompt:
      'Wyjątkowo szybki koronalny wyrzut masy ze Słońca dociera do Ziemi z silnym polem magnetycznym skierowanym na południe — przeciwnie do ziemskiego pola magnetycznego na dziennej stronie magnetosfery. Jaki będzie skutek tego zderzenia?',
    explanation:
      'Gdy pole magnetyczne pędzącego obłoku plazmy słonecznej jest skierowane przeciwnie do pola Ziemi, na granicy magnetosfery zachodzi gwałtowna rekonekcja magnetyczna. Energia wiatru słonecznego wnika wtedy głęboko do jonosfery, rozciągając zorze polarne ku niższym szerokościom geograficznym i indukując prądy w rozległych sieciach przesyłowych.',
    source: 'https://science.nasa.gov/sun/solar-storms-and-flares/',
    scenario: 'particle-burst',
    params: { variant: 'cme-aurora' },
    options: [
      'Przeciwne pola magnetyczne znoszą grawitację Ziemi i trwale wypychają atmosferę w przestrzeń kosmiczną',
      'Rekonekcja magnetyczna otwiera dopływ energii do magnetosfery, wywołując ekstremalną burzę geomagnetyczną i zorze daleko od biegunów',
      'Obłok plazmy odbija się bez śladu jak od lustra, nie wywołując żadnych zórz ani zaburzeń pola',
      'Ziemskie oceany natychmiast zamarzają na równiku wskutek zablokowania światła widzialnego Słońca',
    ],
    correctIndex: 1,
    theory:
      'Koronalny wyrzut masy to miliardy ton namagnesowanej plazmy wyrzucone ze Słońca z prędkością sięgającą nawet kilku tysięcy kilometrów na sekundę. Skutki uderzenia takiego obłoku zależą od orientacji niesionego przez niego pola magnetycznego względem ziemskiej magnetosfery. Przy zwrocie południowym linie obu pól łączą się i przełączają, otwierając cząstkom drogę w głąb górnej atmosfery. Podczas najsilniejszej znanej burzy słonecznej w 1859 roku, nazwanej zjawiskiem Carringtona, zorze polarne obserwowano nawet nad Karaibami, a w liniach telegraficznych pojawiały się iskry.',
  },
  {
    id: 'W42',
    kind: 'what-if',
    category: 'solar-system',
    difficulty: 3,
    prompt:
      'Aktywna kometa zbliża się do peryhelium i intensywnie uwalnia zarówno lekki gaz ulegający jonizacji, jak i cięższe drobiny skalnego pyłu. Co dzieje się z uformowanym z nich warkoczem?',
    explanation:
      'Naładowane cząstki wiatru słonecznego porywają zjonizowany gaz komety niemal idealnie prosto w kierunku przeciwnym do Słońca. Cięższe ziarna pyłu reagują słabiej na ciśnienie światła słonecznego i zachowują część pędu orbitalnego jądra, tworząc osobny, łagodnie zakrzywiony warkocz.',
    source: 'https://science.nasa.gov/solar-system/comets/facts/',
    scenario: 'flyby',
    params: { variant: 'comet' },
    options: [
      'Gaz i pył zbijają się w pojedynczą sztywną smugę skierowaną zawsze dokładnie w stronę Słońca',
      'Cały gaz wraca na powierzchnię jądra, a w przestrzeni zostają jedynie nieruchome głazy',
      'Oba składniki tworzą zamknięty pierścień wokół samego jądra komety bez żadnego warkocza',
      'Rozdziela się on na prosty warkocz jonowy odpychany wiatrem słonecznym oraz zakrzywiony warkocz pyłowy',
    ],
    correctIndex: 3,
    theory:
      'Zamarznięte jądro komety ma zazwyczaj zaledwie kilka lub kilkanaście kilometrów średnicy, ale blisko Słońca otacza się rozległą głową gazowo-pyłową szeroką na setki tysięcy kilometrów. Promieniowanie ultrafioletowe Słońca jonizuje uwalniane gazy, które wiatr słoneczny pędzący kilkaset kilometrów na sekundę zdmuchuje w prosty, często niebieskawy warkocz jonowy. Drobiny pyłu są znacznie masywniejsze od pojedynczych jonów, więc światło słoneczne odpycha je wolniej i wchodzą na własne, nieco szersze orbity wokół Słońca. Dlatego jasna kometa na nocnym niebie często prezentuje jednocześnie dwa rozchylone warkocze o odmiennym kształcie i zabarwieniu.',
  },
];
