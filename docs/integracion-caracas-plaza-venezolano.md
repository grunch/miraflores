# Integración del estudio Plaza El Venezolano

Destino: [grunch/caracas](https://github.com/grunch/caracas). La plaza ya existe en las seis épocas en la base `e2ca9ae62` (PRs #649, #651, #656). No se debe añadir otro hito ni superponer el GLB del estudio sobre ella.

Implementación y evidencia comparativa: [PR #661 de grunch/caracas](https://github.com/grunch/caracas/pull/661), en borrador hasta revisión humana. [Documentación de implementación](https://github.com/grunch/caracas/blob/feat/estudio-plaza-venezolano/docs/plaza-venezolano-estudio.md).

## Contrato del estudio

`crearPlazaVenezolano({anio, nivelDetalle, estatua1889})` devuelve `{plaza, capas, etapa, implantacion}`. Años: 1772, 1843, 1889, 1911, 1936, 1946. Detalles: `estudio` y `ciudad`. Año o detalle inválido lanza `RangeError`. `estatua1889` permite comparar las dos situaciones de ese año; por defecto se conserva la huella que usa Caracas.

Metros nominales, Y arriba, X hacia el este de la cuadra, Z hacia su sur; el marco está girado respecto del norte verdadero. La base es plana en Y=0. El visor centra la cámara según la envolvente porque 1889 incluye los pasajes. Capas: suelo, reloj, monumento, pila, baranda y mercado. Los edificios adyacentes no forman parte del GLB.

`plaza-venezolano-implantacion.json` conserva la procedencia y el marco del sistema. Procede de `aMetrosDelMarco(MARCO_VENEZOLANO)` con conversión `[a,b] → [-b,a]`; coordenadas en píxeles se convierten con el factor del sistema, 0,5 m/px. No trasladar estos números directamente a coordenadas de mundo ni aplicar dos veces su rotación.

## Adaptación implementada

1. Conservar `plazaVenezolano`, sus contornos, plantas, supresiones y `chocanPorEpoca`. El suelo sigue usando `sueloDeCapa`; se mantienen la triangulación y el seguimiento del relieve.
2. Separar en 1889 el suelo de la plaza B del de sus pasajes. La plaza tiene tono mineral neutro; los pasajes conservan tierra. Desde 1911, mismo tono mineral en el contorno existente. Fuentes y límites: [investigación](plaza-venezolano-investigacion.md), S6 y S13; no se inventa un mosaico decorativo.
3. Copiar sin cambios `src/plaza-venezolano-jaulas.js` a `src/hitos/plaza-venezolano-jaulas.js`. Es lógica pura: cajas con centro y tamaño, sin Three.js ni materiales. `jaula` transforma cada caja a la API del pintor y conserva vida, ancla, rasante, color y fusión de geometría del sistema. No añade materiales transparentes ni llamadas de dibujo individuales.
4. Conservar los puntos y cantidades existentes: junto al pedestal en 1936; noreste en 1946. La huella máxima sigue siendo 0,5 × 0,36 m por pila de jaulas. Los huecos son reales; las piezas superiores se reducen y no incorporan aves de especies inventadas.
5. Corregir la descripción de la pila pétrea: Landaeta sí proporciona forma (columna cuadrada con platón), aunque no medidas. Sigue sin modelarse porque sus fechas, 1845–1879, no coinciden con los años seleccionados.

No cambian los datos del pipeline ni es necesaria una publicación de datos: el cambio se genera en el worker de hitos al cargar el código. El relieve y las colisiones siguen siendo responsabilidad del adaptador existente; el GLB plano no se carga en producción.

## Validación

Miraflores: pruebas de las seis épocas, capas, geometría finita, límites de tamaño, jaulas abiertas y entradas inválidas. Validador de navegador: perspectiva y planta, exportación GLB con cabecera válida, niveles de detalle, móvil y errores de JavaScript.

Caracas: tests de pavimento y geometría de jaulas, regresión del reloj y plantas, suite unitaria, E2E y comparación visual/rendimiento sobre la misma muestra de datos en base y rama. La documentación del PR registra exactamente qué se ejecutó y qué queda pendiente de prueba humana.

No aumentar un presupuesto para ocultar una regresión: medir antes y después; el incremento procede de barrotes y de separar suelo de pasaje, no de duplicar el modelo completo.
