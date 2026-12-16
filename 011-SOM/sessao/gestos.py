"""Mapa de direção do som de Pulso. A marca em cada tomada coincide com F do render.
A velocidade é assinada. O movimento no estéreo vai de -1 (esquerda) a 1 (direita).
Os valores em dB são relativos ao maior nível eficaz de 36 ms do recorte filtrado."""
import csv
from pathlib import Path
events=[]
def e(bus,f,text,name,start,end,mark,rate,level,pan=0,hp=65,lp=13900,wet=.13,fade=(3,28),bend=0,width=.84):
 left,right=pan if isinstance(pan,tuple) else (pan,pan)
 assert start<=mark<=end and 0<=f<2010,(text,name,mark)
 events.append([f,bus,text,name+'.wav',start,end,mark,rate,level,left,right,hp,lp,wet,*fade,bend,width])
obj=lambda *a,**k:e('Corpo',*a,**k)
ui=lambda *a,**k:e('Interface',*a,**k)
air=lambda *a,**k:e('Movimento',*a,**k)
env=lambda *a,**k:e('Ambiente',*a,**k)
# F0–138. O mesmo gesto de ventosa volta na última piscada.
air(4,'Borda do aro','sopro',.17,.95,.30,.91,-22,(-.25,.07),105,10200,.30,(75,172),-.25)
obj(6,'Separação da película','ventosa',7.76,8.25,8.03,1.05,-19.8,-.17,140,10800,.18,(12,51))
air(20,'Corpo em queda','tecido',1.55,2.27,1.99,.83,-23,(-.23,.14),92,8200,.06,(63,90),-.34)
obj(29,'Peso na aterrissagem','salto',0,.48,.021,.57,-14,.06,32,3600,.13,(2,75))
obj(30,'Sucção do piso','ventosa',.012,.33,.106,.79,-20,.05,103,9200,.1)
air(36,'Rebote saindo do piso','tecido',3.28,3.72,3.43,-1.15,-26,(.09,-.12),130,8000,.13,(22,52))
obj(43,'Primeira piscada','ventosa',1.94,2.13,2.02,1.77,-23,-.05,430,11800,.11)
obj(62,'Segundo contato','salto',0,.36,.02,.93,-19,.02,51,4900,.10)
for j,(f,pt,pan) in enumerate([(62,2.02,.26),(65,4.03,.56),(68,6.02,.15),(71,.106,-.39),(74,10.08,-.6),(77,8.03,-.22)]):
 obj(f,'Saída do agente '+str(j+1),'ventosa',max(0,pt-.082),pt+.131,pt,[1.34,1.75,1.07,1.66,1.31,1.91][j],-28.1+((j+1)%3),pan,340,10100,.12,(4,35))
air(81,'Órbita no primeiro plano','tecido',6.22,6.96,6.49,1.09,-25,(.53,-.64),165,6000,.12,(54,77),-.33)
ui(95,'Encaixe do título','lente',2.944,3.304,3.08,1.35,-30,.15,290,7200,.16)
obj(113,'Olhar para a órbita','impressora',0,.33,.122,1.73,-27,-.22,119,8400,.07,(7,52))
air(131,'Abertura dos agentes','tecido',7.92,8.85,8.43,.88,-19,(-.2,-.75),80,8400,.17,(122,106),-.27)
ui(138,'Trilho do aparelho','lente',1.29,1.88,1.58,.61,-27,(.63,.2),146,3270,.09,(48,90),-.19)
# Vidro. A sucção chega antes do contato. O ruído de dados vem depois do impacto.
obj(145,'Aperto da esfera','ventosa',7.72,8.12,7.91,-1.05,-24,-.55,179,7200,.09,(25,32))
air(158,'Último impulso ciano','tecido',.01,.57,.316,1.49,-18,(-.61,.24),130,12400,.08,(35,47),-.45)
obj(163,'Massa contra o vidro','salto',0,.465,.021,.47,-14,.27,32,3200,.2,(1,96))
obj(163,'Face do vidro','cristal',.422,.704,.482,.71,-18.5,.25,370,13000,.29,(7,52))
obj(166,'Flexão do aparelho','lente',6.658,7.52,6.978,.91,-23,(.25,-.01),113,4100,.12,(165,116))
ui(171,'Ruptura da malha em pixels','fluxo',0,.60,.078,1.08,-21,(.31,-.31),335,13000,.19,(5,90))
ui(181,'Pixels se dispersam','dados',1.94,2.94,2.495,1.62,-23,(-.4,.44),420,11200,.19,(90,156),-.21)
ui(193,'Pixels voltam ao visor','agua',7.16,7.99,7.248,-2.02,-24,(.39,.04),386,8600,.18,(107,32),.24)
obj(202,'Agente encaixado','ventosa',3.91,4.239,4.032,1.26,-20,0,141,11400,.12)
ui(218,'Ignição do app','impressora',3.31,3.97,3.545,1.46,-23,(-.04,-.22),124,6100,.17,(42,113))
air(229,'Mudança de plano do vidro','tecido',9.9,10.72,10.20,.89,-23,(.31,-.49),53,5300,.06,(53,88),-.24)
# Instantes das vinte velas, obtidos pela inversão do relógio da 008.
frames=[231,241,250,258,264,270,276,281,286,292,297,303,309,314,320,326,332,339,346,354]
prices=[1160,1118,1036,1075,1035,995,1014,928,975,993,917,864,904,875,806,833,899,850,871,808,747]
for j,f in enumerate(frames):
 up=prices[j+1]<prices[j]
 pan=[-.22,-.18,-.14,-.13,-.12,-.19,-.23,-.14,-.07,-.13,-.03,.04,.07,.09,.16,.21,.23,.30,.32,.36][j]
 level=-33+(4.7 if j in [0,3,8,13,18,19] else 0)+.75*(j%3)
 if up:
  m=[.092,.24,.477,.595,.714][(j*3)%5]
  ui(f+3,'Vela verde %02d'%(j+1),'cristal',m-.027,m+.066,m,1.08+.3*(j%4)/4,level,pan,430,7890,.18,(5,29))
 else:
  m=.024 if j%2 else .109
  ui(f+2,'Vela vermelha %02d'%(j+1),'tecla',m-.02,m+.076,m,.78+(j%4)*.035,level+.8,pan,178,5100,.085,(2,29))
air(289,'Câmera acompanha a lateral','trilho',.54,3.99,2.995,1.78,-25,(.6,-.38),47,1150,.14,(445,337),.43)
ui(326,'Pressão acumulada do gráfico','impressora',4,7.742,6.31,1.94,-28,(-.3,.22),111,3400,.08,(492,134),.31)
air(357,'Último impulso antes da alta','sopro',.26,.93,.388,-1.16,-23,(-.1,.28),115,8000,.12,(141,46))
# F360. O arco passa da faísca à corrente de ar e se abafa na nuvem.
obj(360,'Disparo da última vela','fogo',.027,.85,.183,1.23,-16,.26,52,6300,.15,(41,196))
ui(365,'Pavio aceso','arco',1.175,1.922,1.367,1.34,-24,(.31,.06),830,14000,.20,(96,124))
ui(397,'Rastro de faíscas','arco',3.48,4.876,4.226,1.42,-26,(.09,-.16),1380,11100,.21,(113,270))
air(409,'Subida em grande angular','trilho',3.4,7.85,4.14,-1.77,-21,(.16,-.18),85,3600,.32,(368,290),.51)
air(431,'Camada de vapor','agua',.07,1.91,.57,.87,-26,(.38,-.31),205,1350,.21,(252,290),-.32)
env(440,'Motor ainda encoberto','jato',.02,1.542,.927,.93,-23,(-.62,-.36),34,690,.05,(385,308))
env(479,'Avião em aproximação','jato',0,3.608,1.588,1.26,-17.6,(-.71,.37),48,6500,.097,(496,247),-.24)
air(492,'Aproximação sob a asa','tecido',4.61,5.36,4.99,-1.47,-22,(-.24,.21),80,6100,.04,(96,82))
obj(500,'Contato da asa com a vela','chapa',0,1.12,.048,1.07,-15.2,-.08,61,9250,.22,(5,170))
obj(501,'Flexão da estrutura','salto',0,.48,.02,.34,-16,.01,28,490,.12,(3,155))
env(507,'Combustão na turbina','fogo',0,2.802,.161,.76,-15.8,(.08,-.48),38,10200,.19,(53,535),-.13)
ui(512,'Fragmentos em rotação','arco',5.412,6.44,5.64,.67,-29,(-.2,-.76),1248,12100,.21,(40,336))
env(551,'Deslocamento da fuselagem','jato',3.026,8.91,5.10,1.62,-22,(-.23,.51),64,3640,.07,(518,791),-.29)
air(604,'Encostar na janela','tecido',12.31,13.23,12.744,.63,-23,(-.31,.02),40,2900,.12,(63,130))
# A cabine ouve o mesmo avião por trás do isolamento da janela.
env(636,'Pressão interna da cabine','jato',2.68,8.86,3.546,.89,-28,0,53,381,.11,(435,1140),0,.28)
obj(622,'Janela atravessada','ventosa',5.894,6.37,6.024,.56,-24,.05,107,1670,.09,(24,156))
obj(675,'Movimento da cabeça','tecido',1.819,2.181,1.977,.64,-32,(-.16,.07),226,2110,.035,(65,85))
ui(717,'Foco passa ao telefone','lente',.054,.899,.644,.76,-30.8,(-.25,.22),152,2700,.04,(56,66))
obj(751,'Telefone se firma na mão','tecla',.044,.305,.111,.53,-26,.22,150,2600,.05,(24,89))
ui(777,'Pixels revelam o botão','dados',.08,1.93,.979,1.39,-27.4,(-.32,.37),410,7960,.14,(148,234))
ui(815,'Cursor em aproximação','lente',4.875,5.535,5.195,1.72,-29,.32,276,6800,.07,(64,64))
obj(837,'Pressão em Inscrever-se','tecla',.0,.316,.024,.93,-16.2,.10,87,11080,.10,(1,46))
obj(837,'Curso mecânico do botão','salto',0,.35,.020,.72,-18.5,.05,40,1230,.12,(1,103))
ui(845,'O clique se espalha em pixels','fluxo',0,.614,.079,.84,-21,(.05,-.48),421,10600,.22,(7,108))
ui(852,'Confirmação no vidro','cristal',.195,.448,.244,.62,-24,-.12,822,13500,.34,(11,76))
obj(874,'Face inteira do portal','impressora',.898,2.721,1.508,1.49,-22,0,104,4750,.23,(218,216),.26)
air(909,'A câmera cruza o botão','sopro',.102,1.033,.397,-.68,-16,(.31,-.15),63,9000,.36,(119,76),.42)
env(923,'Profundidade da avenida','trilho',.21,7.78,2.905,1.47,-24,(-.38,.45),42,1780,.28,(782,971),-.16)
# Preenchimentos luminosos com posições do relógio e das curvas da câmera.
charge=[(949,-.32,'Claude'),(968,.54,'ChatGPT'),(988,-.46,'Gemini'),(1000,.43,'Lovable'),(1023,-.51,'MiniMax'),(1038,.48,'DeepSeek'),(1055,-.64,'Perplexity'),(1070,.48,'n8n'),(1085,-.37,'Cursor'),(1097,.35,'Kling'),(1127,-.51,'Higgsfield'),(1134,.65,'Runway'),(1151,-.44,'Mistral'),(1163,.31,'Codex'),(1189,-.62,'Copilot'),(1202,.44,'Qwen'),(1218,-.52,'Notion'),(1231,.46,'Make')]
for j,(f,p,brand) in enumerate(charge):
 pt=[.30,2.032,2.31,2.60,3.04,3.31,3.91,5.25][(j*5)%8]
 if j in [0,4,7,10,14,17]:
  ui(f,brand+' · carga de cor','dados',pt-.116,pt+.221,pt,.82+j%3*.16,-29.4,(p*.08,p),388,7340,.33,(55,132),.54)
 elif j in [2,5,8,12,15]:
  ui(f,brand+' · corrente de luz','fluxo',.03,.476,.312,-1.15-.07*(j%4),-33,(p*.22,p),657,5700,.27,(67,91),.31)
 else:
  ui(f,brand+' · brilho local','lente',5.07,5.374,5.184,-.88-(j%3)*.13,-34.5,(p*.15,p),613,3900,.31,(84,108),.23)
env(1112,'Ressonância entre edifícios','impressora',3.71,7.587,5.36,.391,-31.7,(.27,-.18),89,1790,.45,(638,986),.4,.72)
for j,(f,p) in enumerate([(982,.67),(1010,-.72),(1046,.56),(1086,-.46),(1110,.61),(1166,-.77),(1202,.65),(1238,-.49)]):
 mark=[6.485,8.431,10.2,12.506,12.996,14.77,15.016,3.433][j]
 air(f,'Passagem das fachadas '+str(j+1),'tecido',mark-.219,mark+.267,mark,.94+(j%4)*.108,-26.8+(j in [0,5])*2,(-.12*p,p),109,6100,.17,(45,66),-.32)
ui(1117,'Claude central · luz no metal','arco',7.02,7.88,7.234,-.95,-25.8,(-.37,.24),650,11100,.26,(118,107))
air(1152,'Passagem por baixo de Claude','impressora',3.226,4.124,3.54,-.66,-22.5,(-.13,.68),76,3660,.23,(225,148),-.3)
# A distância da câmera a cada aro, calculada em percurso.js, aciona os retornos.
air(1295,'Chegada ao primeiro aro','sopro',0,1.019,.387,.73,-18.5,(-.46,.08),72,9510,.41,(95,136),-.32)
env(1376,'Pressão dentro do túnel','trilho',0,9.453,3.13,1.26,-22.6,(.42,-.37),46,2670,.28,(902,1210),.21)
rings=[1307,1314,1326,1338,1381,1423,1461,1499,1537,1570,1597,1616,1629,1640,1649]
for j,f in enumerate(rings):
 snd=['tecido','chapa','cristal'][j%3]
 pt={'tecido':6.779,'chapa':.2,'cristal':.591}[snd]
 p=(-1)**j*(.33+j%4*.1)
 air(f,'Aro '+str(j+1),snd,pt-.092,pt+.24,pt,(.83 if j%3==0 else .62)+j*.028,-27-(j%2)-max(0,(j-8)*1.44),(-p,p),154,4440,.31,(34,130),-.18)
ui(1334,'Varredura das capas à esquerda','dados',1.773,3.072,2.346,-.93,-26,(-.78,-.1),937,7270,.21,(181,162))
obj(1387,'Bot cruza o tubo','ventosa',9.796,10.332,10.075,.77,-22,.01,99,9170,.23,(32,91))
ui(1455,'Varredura das telas à direita','arco',2.29,3.34,2.752,.92,-28,(.68,.06),970,7250,.13,(150,218))
air(1500,'Agentes em contrafluxo','tecido',14.582,15.258,15.01,-.95,-24.3,(.58,-.57),88,8770,.14,(35,84))
ui(1546,'Última fileira de telas','fluxo',.008,.585,.309,-.71,-24.2,(.54,-.38),525,10900,.26,(57,73))
# O túnel encolhe até caber no esmalte. A órbita devolve os sons do primeiro plano.
air(1604,'Túnel dentro do reflexo','agua',3.36,5.524,3.817,-1.26,-23.5,(-.47,.03),142,4280,.17,(329,179),-.38)
obj(1616,'Curvatura do vidro','cristal',.03,.741,.091,-.68,-25.5,.07,306,9100,.36,(240,128))
env(1653,'Distância da órbita','jato',6.66,10.0,8.51,-.85,-30,(-.43,.48),66,1346,.31,(552,768),0,.64)
obj(1671,'Piscada no espaço','ventosa',1.914,2.224,2.02,1.53,-21,-.136,359,11000,.19,(19,69))
air(1718,'Órbita se inclina','tecido',6.17,7.015,6.774,-.82,-25.5,(-.64,.48),105,5800,.27,(67,77))
obj(1751,'Olho da estrela','ventosa',3.913,4.184,4.034,1.84,-24,.21,380,9750,.18,(21,33))
air(1784,'Estrela junto da lente','tecido',7.9,8.902,8.423,.74,-17.6,(.41,-.52),67,5800,.13,(112,84),-.44)
obj(1794,'Explosão de partículas azuis','agua',7.058,8.704,7.251,1.47,-23.5,(-.43,.39),546,6880,.21,(70,283))
ui(1823,'Pixels se atraem','dados',3.42,5.76,4.422,-1.39,-25.4,(-.54,.51),524,12200,.22,(253,236))
for j,f in enumerate([1827,1839,1853,1866]):
 m=[.09,.24,.48,.59][j]
 ui(f,'Relevo de '+'Labs'[j],'cristal',m-.023,m+.11,m,[.75,1.12,.87,1.20][j],-26.2+j*.55,-.45+.30*j,355,11400,.38,(3,49))
air(1869,'Ar atraído pelas letras','sopro',.257,1.014,.312,-.79,-22.8,(-.26,.15),141,5300,.3,(195,88),.31)
obj(1874,'Peso da assinatura','salto',0,.48,.021,.41,-17.7,0,37,1600,.26,(3,183))
ui(1876,'Selo de vidro','fluxo',0,.64,.073,.61,-23,(.2,-.18),437,10300,.37,(31,139))
obj(1920,'Última piscada','ventosa',.009,.27,.105,1.63,-23.4,.038,372,10400,.23,(8,66))
with Path('sessao/gestos.csv').open('w',newline='')as out:
 w=csv.writer(out);w.writerow(['F','grupo','gesto','arquivo','inicio_s','fim_s','marca_s','velocidade','nivel_dB','pan_de','pan_ate','corte_graves_Hz','corte_agudos_Hz','sala','entrada_ms','saida_ms','variacao','largura'])
 w.writerows(sorted(events,key=lambda x:x[0]))
print(len(events),'camadas')
