const material={
 filme:'../../013-IA/Arco/saidas/Arco-IA.mp4',
 inicial:'../../013-IA/Arco/matrizes/Arco-mudo-R01.mp4',
 ancoras:[47,130,301,437,577,829],
 revisao:[
  'A abertura mostra a mesma caneta traçando a haste em ambas as versões. Para comparar a posição da ponta na descida, passe ao primeiro toque.',
  'Repare na ponta da caneta à direita, pouco antes do toque. A nova trajetória dá mais espaço ao gesto e mantém o contato em F130.',
  'Em F301, a tampa do primeiro render ficou atrás do suporte prateado. O agente refez o encaixe. Na versão revisada, o símbolo acompanha a concha durante toda a acomodação.',
  'Quando a amostra chega, a tampa e o suporte recuam juntos. Compare a resposta nas bordas do disco de F437 a F448.',
  'A galeria conserva a composição e o tempo do primeiro render. Preste atenção em como a cor do fone central ainda guia o olhar.',
  'Compare o espaço entre as letras do nome Arco quando elas terminam de subir.'
 ],
 projeto:'../../013-IA/Arco-Estudio.html',
 comSom:'../../013-IA/Arco-Som/saidas/Arco-IA-Foley.mp4',
 cenas:[
 {nome:'Entrada',f:[47,47,47],antes:47,depois:58,
  nota:'Siga a ponta da caneta na curva do desenho.',
  ref:['Em Pulso, acompanhe o primeiro impulso do agente preto após a queda.','Atlas reutiliza a queda de Pulso. A diferença aparece quando o agente ativa a tela.']},
 {nome:'Primeiro toque',f:[130,163,163],antes:39,depois:76,
  nota:'Observe a ponta, o botão e o intervalo até o esboço ganhar volume.',
  ref:['Em Pulso, o agente ciano encosta no vidro e se dispersa em pixels.','Em Atlas, o mesmo contato liga a tela que vai abrir o mapa.']},
 {nome:'Profundidade',f:[263,309,309],antes:61,depois:73,
  nota:'Veja a distância entre a almofada, a concha e o disco durante a aproximação.',
  ref:['A câmera de Pulso se aproxima do gráfico e passa entre as velas.','A câmera de Atlas desce ao relevo e acompanha a ponta do trajeto.']},
 {nome:'Ação e resposta',f:[437,500,400],antes:77,depois:77,
  nota:'Siga a amostra de cor até a superfície. Veja onde o novo acabamento começa.',
  ref:['Compare com o instante em que a vela alcança a asa e a turbina reage.','Na chegada ao destino, a ponta da rota indica onde o marcador vai crescer.']},
 {nome:'Enquadramento',f:[577,1724,351],antes:64,depois:68,
  nota:'Compare o tamanho do fone central com o das variações que entram pelas bordas.',
  ref:['O recuo da câmera revela a órbita em volta do agente preto.','A câmera acompanha a curva do percurso sem perder de vista a ponta luminosa.']},
 {nome:'Assinatura',f:[784,1851,425],antes:137,depois:54,
  nota:'Acompanhe a haste do fone quando as conchas recuam. A curva inicial reaparece no símbolo da Arco.',
  ref:['Em Pulso, a estrela passa pela lente. Os pixels seguintes revelam o nome Labs.','No fim de Atlas, o marcador revela o rosto do agente e identifica o mirante.']}
 ]
}

material.cenas.forEach(m=>m.f[3]=m.f[0])
