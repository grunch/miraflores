# Integrar Plaza Mayor / Plaza Bolívar en grunch/caracas

Modelo preparado en Miraflores; **integración aún no realizada**. Destino: [grunch/caracas](https://github.com/grunch/caracas). Leer primero [investigación y límites](plaza-bolivar-investigacion.md).

## Archivos y contrato

Copiar `src/plaza-bolivar.js`, `src/plaza-bolivar-datos.js` y `src/optimizar-panteon.js` a un directorio de modelos del destino, manteniendo sus imports relativos (o reutilizando allí el optimizador equivalente). Solo requieren Three.js y su `BufferGeometryUtils`. No copiar el visor, CSS ni imágenes de referencia para el mapa. Los GLB son entregables de inspección; el contrato habitual del destino genera geometría en ejecución.

```js
import {crearPlazaBolivar} from './plaza-bolivar.js';
const {plaza, capas, etapa, huella} = crearPlazaBolivar({
  anio: 1889,
  nivelDetalle: 'ciudad',
});
contenedorDelHito.add(plaza);
```

Retorna un `Group`, siete capas (`suelo`, `arquitectura`, `cubiertas`, `mercado`, `monumento`, `jardines`, `mobiliario`), metadatos de etapa y huella. Metros nominales, +Y vertical, +X este, +Z sur; origen al centro de la plaza, **y=0 en el piso terminado**. El zócalo desciende hasta −0,70 m. No normalizar por el mínimo del bounding box: enterraría o elevaría el piso indebidamente. Solo acepta los cinco años documentados y los niveles `estudio`/`ciudad`; rechaza otros valores.

## Correspondencia de épocas

| Índice del destino | Año | Familia |
|---|---|---|
| 0 | 1578 | Retirado; no llamar a este generador |
| 1 | 1772 | Mercado |
| 2 | 1843 | Mercado, nombre Bolívar |
| 3 | 1889 | Jardín y monumento |
| 4 | 1911 | Jardín y mosaico |
| 5 | 1936 | Jardín y mosaico |

Usar `const porEpoca = {1:1772, 2:1843, 3:1889, 4:1911, 5:1936}`. Los índices no son años. No pasar el valor fraccionario de la ola a `crearPlazaBolivar`; construir variantes discretas y aplicar las transiciones con el adaptador de hitos existente.

## Sustituir el hito actual

La definición existente está en `src/hitos/datos/plaza-bolivar.js`. A la fecha de consulta su marco es `{x:8964.25, y:6834.5, eje:EJE_DAMERO}`, huella 86 × 82 m, con `EJE_DAMERO=[0.9861,0.1659]` y `METRO=0.5` en `src/hitos/datos/marco.js`. Son coordenadas del mosaico de 1936, **no coordenadas del mundo Three.js**. Revisarlas contra la rama actual antes de integrar.

1. Conservar id `plaza-bolivar`, anclaje, planta, supresión y ficha del hito. Registrar un generador específico siguiendo el patrón de los modelos arquitectónicos ya adaptados en `src/hitos/`.
2. Sustituir las partes antiguas `galeriasDeMercado`, `puestos`, `estatuaEcuestre`, `verjaPerimetral` y `faroles`; no añadir el modelo encima de ellas. Resolver explícitamente qué sistema dibuja el suelo y los árboles.
3. Convertir posición y eje mediante las mismas funciones del adaptador existente. En un sistema X/Z con Z creciendo al sur, el eje este local pasa a `(ux,uy)` en el plano y el sur local a `(-uy,ux)`. Verificar con las esquinas Principal, La Torre, Las Monjas y Las Gradillas antes de decidir el signo de `rotation.y`.
4. Conservar la supresión de edificios y vegetación genérica dentro de la huella. No suprimir los hitos vecinos. Las galerías del mercado están dentro de la huella nominal.
5. Incorporar los materiales al sistema de épocas, tinta y elevación del destino. Los `MeshStandardMaterial` de Miraflores no contienen esos shaders: no basta con insertar el grupo en la escena. Fusionar por material ya reduce mallas, pero aún hay que aplicar los atributos que espera el renderizador del mapa.

## Relieve y circulación: paso obligatorio de la instalación

El contrato ofrece una maqueta plana; el destino tiene una terraza adaptada al terreno. Elegir un único dueño del pavimento:

- Si el destino conserva su terraza, ocultar `capas.suelo` y generar allí el mosaico equivalente. Ajustar la elevación del mobiliario y jardines a la superficie resultante.
- Si se adopta el suelo del estudio, recortar o suprimir el terreno que lo atravesaría, anclar la cota en un punto cartográfico fiable y reconstruir bordes y accesos. No inclinar la estatua ni deformar el caballo al deformar el suelo.

Medir las cuatro esquinas y entradas. Diseñar las escalinatas con esas cotas, sin deducir el número de peldaños de relatos simbólicos. Revisar desde una cámara peatonal todos los bordes para descartar flotación, penetración del terreno o rampas accidentales. Este paso no está resuelto por los GLB.

Mantener `transitable:true`: la huella completa no debe convertirse en una caja de colisión. Generar colisiones selectivas de pilares, pedestal, troncos, fuentes y bancos; puertas, caminos y centro libre deben poder recorrerse. Las mallas están fusionadas por capa/material, de modo que la colisión detallada requiere extracción por geometría o volúmenes auxiliares del adaptador, no nombres individuales de cada banco.

## Rendimiento y ciclo de vida

Usar `ciudad`, que reduce segmentos y omite canastos y remates menores. Las capas se fusionan por material conservando los grupos semánticos. No reconstruir en cada fotograma; crear al cambiar de época o almacenar variantes según el presupuesto. Dos estados iguales de mercado pueden compartir el activo si se gestionan bien los materiales y el descarte. Medir con el conjunto de la ciudad: el visor aislado no garantiza la tasa de cuadros del destino.

Para retirar una variante: quitar el grupo y liberar geometrías y materiales con `Set` para evitar doble liberación. Si un adaptador comparte materiales entre épocas, liberarlos únicamente cuando ninguna variante los use. No liberar materiales globales de Caracas.

## Aceptación de la futura integración

- 1772 y 1843 sin estatua, jardines ni faroles; 1889 y siguientes sin mercado.
- Sin edificios, árboles, pisos, verjas o monumentos duplicados.
- Suelo continuo con las calles y escalinatas coherentes en las cuatro orientaciones.
- Monumento vertical; comprobación independiente de su orientación.
- Modos de tinta y elevación y transición de épocas aplicados a todas las capas.
- Recorrido a pie por entradas cardinales y diagonales; monumento sólido, caminos transitables.
- Comparación con los renders de Miraflores y capturas desde Catedral y Casa Amarilla.
- Pruebas y presupuestos de rendimiento del destino aprobados; guía histórica vinculada desde la ficha.

Los renders y GLB en `entregables/plaza-bolivar/` facilitan la revisión previa. No contienen licencias de fotografías ajenas ni habilitan su publicación.
