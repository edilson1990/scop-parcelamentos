// Base oficial de 205 prefeituras extraída da planilha SCOP/GECB
const CAGEPA_LOGO_B64 = "data:image/jpeg;base64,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";

const PREFEITURAS_PB = [
  {
    "cod": "3000",
    "nome": "ÁGUA BRANCA"
  },
  {
    "cod": "3182",
    "nome": "AGUIAR"
  },
  {
    "cod": "949",
    "nome": "ALAGOA GRANDE"
  },
  {
    "cod": "728",
    "nome": "ALAGOA NOVA"
  },
  {
    "cod": "1481",
    "nome": "ALGODÃO JANDAIRA"
  },
  {
    "cod": "2852",
    "nome": "ALHANDRA"
  },
  {
    "cod": "",
    "nome": "AMPARO"
  },
  {
    "cod": "1554",
    "nome": "APARECIDA"
  },
  {
    "cod": "2976",
    "nome": "ARAÇAGI"
  },
  {
    "cod": "957",
    "nome": "ARARA"
  },
  {
    "cod": "2321",
    "nome": "ARARUNA"
  },
  {
    "cod": "736",
    "nome": "AREIA"
  },
  {
    "cod": "80316630",
    "nome": "AREIA DE BARAUNAS"
  },
  {
    "cod": "9105",
    "nome": "AREIAL"
  },
  {
    "cod": "3557",
    "nome": "AROEIRAS"
  },
  {
    "cod": "80541615",
    "nome": "ASSUNÇÃO"
  },
  {
    "cod": "2984",
    "nome": "BANANEIRAS"
  },
  {
    "cod": "8788",
    "nome": "BARRA DE S. MIGUEL"
  },
  {
    "cod": "3328",
    "nome": "BARRA DE SANTANA"
  },
  {
    "cod": "744",
    "nome": "BARRA SANTA ROSA"
  },
  {
    "cod": "655",
    "nome": "BAYEUX"
  },
  {
    "cod": "965",
    "nome": "BELÉM"
  },
  {
    "cod": "3190",
    "nome": "BELÉM BREJO DO CRUZ"
  },
  {
    "cod": "80318028",
    "nome": "BERNARDINO BATISTA"
  },
  {
    "cod": "1198",
    "nome": "BOA VENTURA"
  },
  {
    "cod": "9083",
    "nome": "BOA VISTA"
  },
  {
    "cod": "2631",
    "nome": "BOM JESUS"
  },
  {
    "cod": "1970",
    "nome": "BOM SUCESSO"
  },
  {
    "cod": "2798",
    "nome": "BONITO DE SANTA FÉ"
  },
  {
    "cod": "752",
    "nome": "BOQUEIRÃO"
  },
  {
    "cod": "82237418",
    "nome": "BORBOREMA"
  },
  {
    "cod": "1228",
    "nome": "BREJO DO CRUZ"
  },
  {
    "cod": "1287",
    "nome": "BREJO DOS SANTOS"
  },
  {
    "cod": "710",
    "nome": "CAAPORÃ"
  },
  {
    "cod": "760",
    "nome": "CABACEIRAS"
  },
  {
    "cod": "671",
    "nome": "CABEDELO"
  },
  {
    "cod": "2305",
    "nome": "CACHOEIRA DOS ÍNDIOS"
  },
  {
    "cod": "80703216",
    "nome": "CACIMBA DE AREIA"
  },
  {
    "cod": "8338",
    "nome": "CACIMBA DE DENTRO"
  },
  {
    "cod": "80447295",
    "nome": "CACIMBAS"
  },
  {
    "cod": "2992",
    "nome": "CAIÇARA"
  },
  {
    "cod": "1236",
    "nome": "CAJAZEIRAS"
  },
  {
    "cod": "3760",
    "nome": "CAJAZEIRINHAS"
  },
  {
    "cod": "1090",
    "nome": "CALDAS BRANDÃO"
  },
  {
    "cod": "2399",
    "nome": "CAMALAÚ"
  },
  {
    "cod": "1708",
    "nome": "CAMPINA GRANDE"
  },
  {
    "cod": "2054",
    "nome": "TACIMA"
  },
  {
    "cod": "81052081",
    "nome": "CAPIM"
  },
  {
    "cod": "3301",
    "nome": "CARAÚBAS"
  },
  {
    "cod": "1244",
    "nome": "CARRAPATEIRA"
  },
  {
    "cod": "2623",
    "nome": "CASSERENGUE"
  },
  {
    "cod": "3093",
    "nome": "CATINGUEIRA"
  },
  {
    "cod": "1503",
    "nome": "CATOLÉ DO ROCHA"
  },
  {
    "cod": "1490",
    "nome": "CATURITÉ"
  },
  {
    "cod": "1112",
    "nome": "CONCEIÇÃO"
  },
  {
    "cod": "3018",
    "nome": "CONDADO"
  },
  {
    "cod": "2879",
    "nome": "CONDE"
  },
  {
    "cod": "1511",
    "nome": "CONGO"
  },
  {
    "cod": "1945",
    "nome": "COXIXOLA"
  },
  {
    "cod": "680",
    "nome": "CRUZ ESPÍRITO SANTO"
  },
  {
    "cod": "876",
    "nome": "CUBATI"
  },
  {
    "cod": "9121",
    "nome": "CUITÉ"
  },
  {
    "cod": "69006822",
    "nome": "CUITÉ DE MAMANGUAPE"
  },
  {
    "cod": "973",
    "nome": "CUITEGI"
  },
  {
    "cod": "2429",
    "nome": "DAMIÃO"
  },
  {
    "cod": "3085",
    "nome": "DESTERRO"
  },
  {
    "cod": "1201",
    "nome": "DIAMANTE"
  },
  {
    "cod": "2046",
    "nome": "DONA INÊS"
  },
  {
    "cod": "1058",
    "nome": "DUAS ESTRADAS"
  },
  {
    "cod": "2364",
    "nome": "EMAS"
  },
  {
    "cod": "779",
    "nome": "ESPERANÇA"
  },
  {
    "cod": "868",
    "nome": "FAGUNDES"
  },
  {
    "cod": "892",
    "nome": "FREI MARTINHO"
  },
  {
    "cod": "68253311",
    "nome": "GADO BRAVO"
  },
  {
    "cod": "2968",
    "nome": "GUARABIRA"
  },
  {
    "cod": "914",
    "nome": "GURINHÉM"
  },
  {
    "cod": "2933",
    "nome": "GURJÃO"
  },
  {
    "cod": "1120",
    "nome": "IBIARA"
  },
  {
    "cod": "1104",
    "nome": "IGARACY"
  },
  {
    "cod": "5347",
    "nome": "IMACULADA"
  },
  {
    "cod": "787",
    "nome": "INGÁ"
  },
  {
    "cod": "663",
    "nome": "ITABAIANA"
  },
  {
    "cod": "1139",
    "nome": "ITAPORANGA"
  },
  {
    "cod": "9113",
    "nome": "ITATUBA"
  },
  {
    "cod": "2801",
    "nome": "JACARAÚ"
  },
  {
    "cod": "1988",
    "nome": "JERICÓ"
  },
  {
    "cod": "213",
    "nome": "JOÃO PESSOA"
  },
  {
    "cod": "70319758",
    "nome": "JOCA CLAUDINO (SANTARÉM)"
  },
  {
    "cod": "1082",
    "nome": "JUAREZ TÁVORA"
  },
  {
    "cod": "3026",
    "nome": "JUAZEIRINHO"
  },
  {
    "cod": "3158",
    "nome": "JUNCO DO SERIDÓ"
  },
  {
    "cod": "2011",
    "nome": "JURIPIRANGA"
  },
  {
    "cod": "3115",
    "nome": "JURU"
  },
  {
    "cod": "3298",
    "nome": "LAGOA"
  },
  {
    "cod": "1074",
    "nome": "LAGOA DE DENTRO"
  },
  {
    "cod": "2909",
    "nome": "LAGOA SECA"
  },
  {
    "cod": "3263",
    "nome": "LASTRO"
  },
  {
    "cod": "3034",
    "nome": "LIVRAMENTO"
  },
  {
    "cod": "1953",
    "nome": "LOGRADOURO"
  },
  {
    "cod": "2895",
    "nome": "LUCENA"
  },
  {
    "cod": "3042",
    "nome": "MALTA"
  },
  {
    "cod": "698",
    "nome": "MAMANGUAPE"
  },
  {
    "cod": "3140",
    "nome": "MANAÍRA"
  },
  {
    "cod": "981",
    "nome": "MARI"
  },
  {
    "cod": "1520",
    "nome": "MARIZÓPOLIS"
  },
  {
    "cod": "9156",
    "nome": "MASSARANDUBA"
  },
  {
    "cod": "69005222",
    "nome": "MATINHAS"
  },
  {
    "cod": "1996",
    "nome": "MATO GROSSO"
  },
  {
    "cod": "1805",
    "nome": "MATURÉIA"
  },
  {
    "cod": "1694",
    "nome": "MOGEIRO"
  },
  {
    "cod": "9130",
    "nome": "MONTADAS"
  },
  {
    "cod": "1724",
    "nome": "MONTE HOREBE"
  },
  {
    "cod": "795",
    "nome": "MONTEIRO"
  },
  {
    "cod": "990",
    "nome": "MULUNGU"
  },
  {
    "cod": "922",
    "nome": "NATUBA"
  },
  {
    "cod": "3247",
    "nome": "NAZAREZINHO"
  },
  {
    "cod": "9172",
    "nome": "NOVA FLORESTA"
  },
  {
    "cod": "3123",
    "nome": "NOVA OLINDA"
  },
  {
    "cod": "906",
    "nome": "NOVA PALMEIRA"
  },
  {
    "cod": "1180",
    "nome": "OLHO D´ÁGUA"
  },
  {
    "cod": "9091",
    "nome": "OLIVEDOS"
  },
  {
    "cod": "2941",
    "nome": "OURO VELHO"
  },
  {
    "cod": "80315542",
    "nome": "PARARI"
  },
  {
    "cod": "3107",
    "nome": "PASSAGEM"
  },
  {
    "cod": "1783",
    "nome": "PATOS"
  },
  {
    "cod": "2143",
    "nome": "PAULISTA"
  },
  {
    "cod": "80586570",
    "nome": "PEDRA BRANCA"
  },
  {
    "cod": "884",
    "nome": "PEDRA LAVRADA"
  },
  {
    "cod": "2828",
    "nome": "PEDRAS DE FOGO"
  },
  {
    "cod": "3530",
    "nome": "PEDRO RÉGIS"
  },
  {
    "cod": "1147",
    "nome": "PIANCÓ"
  },
  {
    "cod": "809",
    "nome": "PICUÍ"
  },
  {
    "cod": "2844",
    "nome": "PILAR"
  },
  {
    "cod": "1007",
    "nome": "PILÕES"
  },
  {
    "cod": "1872",
    "nome": "PILÕEZINHOS"
  },
  {
    "cod": "1015",
    "nome": "PIRPIRITUBA"
  },
  {
    "cod": "2860",
    "nome": "PITIMBÚ"
  },
  {
    "cod": "9164",
    "nome": "POCINHOS"
  },
  {
    "cod": "80318346",
    "nome": "POÇO DANTAS"
  },
  {
    "cod": "81089880",
    "nome": "POÇO DE JOSÉ MOURA"
  },
  {
    "cod": "1252",
    "nome": "POMBAL"
  },
  {
    "cod": "2925",
    "nome": "PRATA"
  },
  {
    "cod": "3050",
    "nome": "PRINCESA ISABEL"
  },
  {
    "cod": "817",
    "nome": "PUXINANÃ"
  },
  {
    "cod": "825",
    "nome": "QUEIMADAS"
  },
  {
    "cod": "69933480",
    "nome": "QUIXABA"
  },
  {
    "cod": "2917",
    "nome": "REMÍGIO"
  },
  {
    "cod": "2810",
    "nome": "RIACHÃO"
  },
  {
    "cod": "1465",
    "nome": "RIACHÃO DO BACAMARTE"
  },
  {
    "cod": "1325",
    "nome": "RIACHO DE SANTO ANTÔNIO"
  },
  {
    "cod": "1260",
    "nome": "RIACHO DOS CAVALOS"
  },
  {
    "cod": "2836",
    "nome": "RIO TINTO"
  },
  {
    "cod": "80430651",
    "nome": "SALGADINHO"
  },
  {
    "cod": "701",
    "nome": "SALGADO SÃO FELIX"
  },
  {
    "cod": "82193467",
    "nome": "SANTA CECÍLIA"
  },
  {
    "cod": "3271",
    "nome": "SANTA CRUZ"
  },
  {
    "cod": "2127",
    "nome": "SANTA HELENA"
  },
  {
    "cod": "81958893",
    "nome": "SANTA INÊS"
  },
  {
    "cod": "3069",
    "nome": "SANTA LUZIA"
  },
  {
    "cod": "3565",
    "nome": "SANTA RITA"
  },
  {
    "cod": "2453",
    "nome": "SANTA TEREZINHA"
  },
  {
    "cod": "2488",
    "nome": "SANTANA DE MANGUEIRA"
  },
  {
    "cod": "1171",
    "nome": "SANTANA DOS GARROTES"
  },
  {
    "cod": "81597744",
    "nome": "SANTO ANDRÉ"
  },
  {
    "cod": "1791",
    "nome": "SÃO BENTINHO"
  },
  {
    "cod": "3220",
    "nome": "SÃO BENTO"
  },
  {
    "cod": "1333",
    "nome": "SÃO DOMINGOS CARIRI"
  },
  {
    "cod": "80933505",
    "nome": "SÃO FRANCISCO"
  },
  {
    "cod": "2151",
    "nome": "SÃO JOÃO DO CARIRI"
  },
  {
    "cod": "1856",
    "nome": "SÃO JOÃO RIO DO PEIXE"
  },
  {
    "cod": "3131",
    "nome": "SÃO JOSÉ DE CAIANA"
  },
  {
    "cod": "1759",
    "nome": "SÃO JOSÉ DE ESPINHARAS"
  },
  {
    "cod": "2607",
    "nome": "SÃO JOSÉ DE PIRANHAS"
  },
  {
    "cod": "3166",
    "nome": "SÃO JOSÉ DE SABUGI"
  },
  {
    "cod": "2496",
    "nome": "SÃO JOSÉ DO BONFIM"
  },
  {
    "cod": "80319021",
    "nome": "SÃO JOSÉ DO BREJO DO CRUZ"
  },
  {
    "cod": "3549",
    "nome": "SÃO JOSÉ DOS CORDEIROS"
  },
  {
    "cod": "1732",
    "nome": "SÃO JOSÉ DOS RAMOS"
  },
  {
    "cod": "3239",
    "nome": "SÃO JOSÉ LAGOA TAPADA"
  },
  {
    "cod": "1295",
    "nome": "SÃO MAMEDE"
  },
  {
    "cod": "2950",
    "nome": "SÃO SEBASTIÃO LAGOA DE ROÇA"
  },
  {
    "cod": "9180",
    "nome": "SÃO VICENTE DO SERIDÓ"
  },
  {
    "cod": "1023",
    "nome": "SAPÉ"
  },
  {
    "cod": "841",
    "nome": "SERRA BRANCA"
  },
  {
    "cod": "1066",
    "nome": "SERRA DA RAIZ"
  },
  {
    "cod": "3255",
    "nome": "SERRA GRANDE"
  },
  {
    "cod": "1880",
    "nome": "SERRA REDONDA"
  },
  {
    "cod": "1031",
    "nome": "SERRARIA"
  },
  {
    "cod": "2089",
    "nome": "SERTÃOZINHO"
  },
  {
    "cod": "2437",
    "nome": "SOBRADO"
  },
  {
    "cod": "1040",
    "nome": "SOLÂNEA"
  },
  {
    "cod": "850",
    "nome": "SOLEDADE"
  },
  {
    "cod": "1210",
    "nome": "SOUSA"
  },
  {
    "cod": "89679261",
    "nome": "SOUSA (DAESA)"
  },
  {
    "cod": "2097",
    "nome": "SUMÉ"
  },
  {
    "cod": "1155",
    "nome": "TAPEROÁ"
  },
  {
    "cod": "3077",
    "nome": "TAVARES"
  },
  {
    "cod": "1163",
    "nome": "TEIXEIRA"
  },
  {
    "cod": "2135",
    "nome": "TRIUNFO"
  },
  {
    "cod": "1279",
    "nome": "UIRAÚNA"
  },
  {
    "cod": "930",
    "nome": "UMBUZEIRO"
  },
  {
    "cod": "3174",
    "nome": "VÁRZEA"
  },
  {
    "cod": "70209120",
    "nome": "VIEIRÓPOLIS"
  },
  {
    "cod": "80317400",
    "nome": "VISTA SERRANA"
  },
  {
    "cod": "",
    "nome": "COLAPSO"
  }
];
