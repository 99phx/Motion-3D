from pathlib import Path
from scipy.io import wavfile
import numpy as np,json,csv
chapters=[
(0,"Saída do aro","A ventosa solta o bot. O som do balão dá peso ao primeiro quique e volta menor no segundo."),
(55,"Agentes em órbita","Seis recortes de borracha percorrem o estéreo. O movimento do tecido segue a órbita."),
(137,"Colisão no vidro","O agente ciano se comprime. O vidro recebe o ataque em 2,72 s e os estalos digitais se espalham depois."),
(201,"Ativação e gráfico","O motor da lente acompanha o giro do telefone. Os toques de vidro e tecla seguem o crescimento das vinte velas."),
(354,"Disparo","A última vela dispara em 6 s. Um arco elétrico marca as faíscas e dá lugar ao deslocamento do ar."),
(418,"Nuvem e aproximação","O motor aparece abafado antes de a névoa abrir. A música recua logo antes do choque."),
(491,"Asa e turbina","A chapa dobra em 8,33 s. A chama chega sete quadros depois e deixa o ruído do avião em primeiro plano."),
(594,"Pela janela","Quando a câmera entra na cabine, o mesmo avião perde agudos. A mudança de perspectiva abre espaço para o gesto da mão."),
(732,"Canal na tela","A lente encontra o celular. A luz do botão ganha textura e o ambiente se retrai antes do clique."),
(817,"Inscrever-se","Uma tecla e o toque grave do balão dão curso ao botão em 13,95 s. Os pixels respondem nas duas direções."),
(871,"Portal","O motor puxa toda a superfície do botão. O som se alarga até a entrada na avenida."),
(943,"Avenida","O som de cada símbolo percorre o estéreo com a cor. Os sons mais próximos ganham definição."),
(1101,"Claude e a cidade","A carga de Claude atravessa o campo. O ruído de um servo desacelerado ocupa o fundo da avenida."),
(1245,"Entrada no túnel","O deslocamento do metrô cresce por baixo dos anéis. Os pulsos seguem a passagem da câmera."),
(1371,"Entre as capas","A varredura de dados atravessa as superfícies curvas. O som do personagem volta ao centro."),
(1554,"O reflexo","A imagem do túnel encolhe. A textura de água invertida aproxima o som da superfície do bot."),
(1652,"Órbita","A primeira piscada reaparece no espaço. As passagens mudam de lado com a rotação da câmera."),
(1737,"Salto da estrela","Um tecido desloca ar junto à lente. A estrela se desfaz em gotas curtas e partículas."),
(1810,"Assinatura","Quatro encaixes acompanham as letras de Labs. A última piscada responde à abertura antes da cauda musical.")]
wave={}
for name in ['Mix','Efeitos','Musica','Corpo','Movimento','Interface','Ambiente']:
 sr,v=wavfile.read('audio/'+name+'.wav')
 x=v.astype('float64')/2147483648
 assert sr==48000 and x.shape==(1608000,2)
 peak=np.max(abs(x.reshape(2010,1600)),axis=1)
 wave[name]=np.round(100*np.sqrt(peak)).astype(int).tolist()
Path('sessao/dados.js').write_text('const cenas='+json.dumps(chapters,ensure_ascii=False)+', ondas='+json.dumps(wave,separators=(',',':'))+';\n')
