# Arco de la Federación — ensayo con Sculta

Primera aproximación visual al monumento de El Calvario, Caracas. Geometría original generada con Sculta 0.4.6 WASM; no es un levantamiento ni un modelo final para el mapa.

## Ver el resultado

- [Perspectiva](../../entregables/arco-federacion-sculta/iso.png)
- [Fachada](../../entregables/arco-federacion-sculta/front.png)
- [Cuatro vistas](../../entregables/arco-federacion-sculta/cuatro-vistas.png)
- [GLB](../../entregables/arco-federacion-sculta/arco.glb)
- [Plano SVG](../../entregables/arco-federacion-sculta/plano.svg)
- [Validación y tiempos del motor](../../entregables/arco-federacion-sculta/validacion.json)

## Regenerar

Desde la raíz, con una sesión de coordinación y los directorios reclamados:

```sh
node scripts/agentes.mjs ejecutar --id ID -- python3 estudios/arco-federacion-sculta/validar.py
```

`generar.py` escribe `arco.sculta`, la receta editable que ejecuta Sculta. `validar.py` exporta todas las piezas con `--scene --strict`, verifica estanqueidad y GLB, cuenta triángulos y mide el comando completo con reloj monotónico. La medición de CLI incluye npm, evaluación, exportación GLB, PNG de cuatro vistas y SVG; excluye las dos vistas adicionales.

## Referencias y criterio

- [MPPC, 27/10/2022](https://www.mincultura.gob.ve/eventos/28-de-octubre-se-inaugura-el-arco-de-la-federacion-en-caracas/): fecha de 1895, arquitectos, dimensiones publicadas de 22 × 17 m y descripción ornamental.
- [Fotografía de Muago, 30/10/2021, Wikimedia Commons, CC0](https://commons.wikimedia.org/wiki/File:Arco_de_la_Federaci%C3%B3n_3.jpg): referencia visual consultada, sin incorporarla como textura ni copiarla a los entregables.
- [MPPC, declaración patrimonial](https://www.mincultura.gob.ve/eventos/declarado-monumento-historico-nacional-el-arco-de-la-federacion/): confirma construcción en 1895.

Se representan vano de medio punto, dovelas, juntas de sillares, impostas, pilastras, entablamento, ático, inscripción, escudos y grupo escultórico. Ancho máximo de cornisa: 17 m; coronación aproximada: 22,65 m. Profundidad, vano y distribución ornamental son estimaciones visuales. La imagen de referencia muestra el estado de 2021, no demuestra todos los detalles de 1895.

Esculturas, relieves alados y heráldica son aproximaciones geométricas esquemáticas, sin fidelidad iconográfica. El reverso es una hipótesis simétrica. No se incluyen terreno, escalinata, entorno ni envejecimiento. La validación estricta es por pieza: no certifica que el conjunto superpuesto forme un único sólido imprimible.

Sculta trabaja con Z vertical; el GLB convierte a Y vertical y conserva metros. El GLB original del arco está versionado como entregable; la exportación de prueba del visor se regenera localmente. Para integrar en [grunch/caracas](https://github.com/grunch/caracas) faltan revisión histórica, ajuste al relieve, materiales, colisiones y reducción/agrupación de piezas.

## Interpretación de rendimiento

Los milisegundos del motor no equivalen al tiempo de trabajo del agente. `medicion-final.json` registra el tiempo total del ensayo y la diferencia de contadores de tokens de esta sesión. Los tokens de entrada incluyen contexto repetido; se separan los reutilizados de caché. La medición cierra antes de la respuesta final y no es un importe facturado.

## Visor interactivo

`/arco-federacion.html` se abre desde el catálogo. Ofrece épocas 1911, 1936 y 1946, cinco vistas, capas y exportación de lo visible.

Tras regenerar con Sculta, ejecutar `python3 estudios/arco-federacion-sculta/compilar.py`: conserva las primitivas y transformaciones como parámetros y las dos mallas CSG/texto como vértices. Three.js reconstruye las primitivas con triangulación propia y tubos cerrados; no son los mismos índices del GLB original. No se descarga ni ejecuta WASM en el visor. La prueba estricta de Sculta corresponde al GLB original; el visor verifica geometría finita, dimensiones y exportación.

El adaptador en [grunch/caracas](https://github.com/grunch/caracas) conserva el marco georreferenciado anterior y adapta las proporciones al vano existente; no utiliza el GLB plano directamente. Las esculturas siguen siendo aproximaciones.
