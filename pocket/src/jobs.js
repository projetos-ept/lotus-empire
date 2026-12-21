// Cada profissão altera a forma de lutar sem consumir outro atalho.
export const jobs=[
 [{key:'sun',name:'Lâmina da Aurora',text:'Ataque frontal. O dano de Corte solar aumenta em 30%.'},
  {key:'bastion',name:'Muralha de Âmbar',text:'Defesa. Reduz em 27% o dano recebido, inclusive o do chefe.'}],
 [{key:'aim',name:'Flecha do Zênite',text:'Precisão. Cada terceiro disparo de Flecha de jade causa o dobro de dano.'},
  {key:'mist',name:'Passo da Névoa',text:'Emboscada. Alcance curto, ataque 60% mais rápido e barreira de 68 pontos.'}],
 [{key:'storm',name:'Arauto do Eclipse',text:'Magia ofensiva. Tempestade astral causa 45% a mais de dano em área.'},
  {key:'bloom',name:'Oráculo da Maré',text:'Invoca um espírito que recupera 4 de vida por disparo. Lótus vital concede 38 de barreira.'}],
 [{key:'fists',name:'Trovão do Vale',text:'Sequências rápidas. A cada segundo golpe, causa 70% de dano extra.'},
  {key:'sage',name:'Alma da Nascente',text:'Suporte. Purificação restaura 50% de vida e também concede 28 de barreira.'}]
]
export const tribes=[['Brasa','Avir'],['Junco','Mira'],['Luar','Iri'],['Sino','Ravi'],['Ocre','Tara'],['Bruma','Dev'],['Estrela','Surya'],['Orvalho','Maya']]
export const abilities=[
 [['Corte solar','Golpes contínuos de curta distância.'],['Ruptura solar','Onda de calor que atinge as feras próximas.'],['Guarda de âmbar','Reduz o dano em 62% por 3,5 s.'],['Investida','Avança e mantém a guarda por 1,6 s.']],
 [['Flecha de jade','Tiros rápidos de longo alcance.'],['Chuva de jade','Atinge inimigos ao redor e reduz a velocidade deles em 60% por 2,8 s.'],['Véu de jade','Absorve até 42 pontos de dano.'],['Voo rasante','Esquiva e reduz o intervalo entre disparos em 35% por 2 s.']],
 [['Centelha','Projétil arcano de longo alcance.'],['Tempestade astral','Descarga de alto dano em área.'],['Lótus vital','Restaura 42% da vida máxima.'],['Fenda lunar','Salta pelo espaço e recupera 20 de energia antes do custo.']],
 [['Punho de âmbar','Golpes rápidos corpo a corpo.'],['Roda de fogo','Dano ao redor e atordoamento por 1,2 s.'],['Purificação','Dissipa efeitos negativos e cura 30% da vida.'],['Salto do vento','Esquiva e protege contra efeitos negativos por 3 s.']]
].map(list=>list.map(([name,text])=>({name,text})))
