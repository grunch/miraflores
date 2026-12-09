export const ANIOS_PLAZA=Object.freeze([1772,1843,1889,1911,1936,1946]);
export const FUENTES_PLAZA=Object.freeze([
 {titulo:'Documentos y planos contrastados · investigación del estudio',url:'https://github.com/grunch/miraflores/blob/feat/plaza-el-venezolano/docs/plaza-venezolano-investigacion.md'},
 {titulo:'Landaeta Rosales · Estatuas y pilas antiguas de Caracas (1907)',url:'https://archive.org/details/estatuasypilasan00land'},
 {titulo:'CIDEP · decreto de 1882 y acuerdo de 1883',url:'https://cidep.online/files/recopilacion/tomo-10-1882-1883.pdf'},
 {titulo:'Fundación Arquitectura y Ciudad · historia e iconografía',url:'https://fundaayc.com/2024/06/09/sabia-usted-117/'},
 {titulo:'Esteva-Grillet · Estropicios en San Jacinto',url:'https://tropicoabsoluto.com/2025/03/19/estropicios-en-san-jacinto/'},
 {titulo:'Revista Élite (1933), reproducida en Caracas en Retrospectiva',url:'https://urbanoycotidiano.wordpress.com/2014/05/28/un-paseo-por-el-mercado-de-san-jacinto-y-la-plaza-el-venezolano-de-1900-1950/'}
]);
const textos={
 1772:['La plazuela del convento','Espacio abierto junto a San Jacinto, anterior al reloj de sol. La planta reproduce el ajuste interpretativo del sistema Caracas; no reconstruye el convento.'],
 1843:['El reloj y la plaza','El reloj de sol, fechado en 1802 o 1803 según la fuente, acompaña la plaza. La pila trasladada desde San Pablo en 1845 aún no corresponde.'],
 1889:['Una plaza, dos estados en un año','La baranda y la pila de mármol acompañan la plaza de Mestre. La estatua fue derribada en octubre: el selector permite comparar su presencia anterior con la huella adoptada por Caracas.'],
 1911:['La plaza del mercado de hierro','El monumento a Antonio Leocadio Guzmán vuelve a presidir el espacio. La plaza se adapta al borde del mercado, cuyo edificio es un hito separado.'],
 1936:['Frutas, flores y pajareros','Mesones junto al mercado y jaulas junto al monumento: una interpretación de las fotos y relatos de la plaza como mercado al aire libre.'],
 1946:['Los pajareros al noreste','Se conserva la estatua y se agrupan las jaulas al noreste, siguiendo el recuerdo de Alfredo Cilento Sarli. El mercado aún figura en el plano de 1946.']
};
export function etapaPlaza(anio,{estatua1889=false}={}){
 if(!ANIOS_PLAZA.includes(anio))throw new RangeError('Año no soportado: '+anio);
 return {anio,nombre:anio<1883?'Plaza de San Jacinto':'Plaza El Venezolano',subtitulo:textos[anio][0],historia:textos[anio][1],
 certeza:'Reconstrucción interpretativa. Contornos adaptados del sistema Caracas; alturas, colores y mobiliario aproximados. Las jaulas no reproducen una pieza individual. No es un levantamiento.',
 reloj:anio>=1843,baranda:anio===1889,pila:anio===1889,estatua:anio>=1911||(anio===1889&&estatua1889),mercado:anio>=1936,pavimento:anio>=1889};
}
