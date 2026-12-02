# La tómbola del instituto

¿Cuántos premios conviene preparar para 600 jugadas en la feria del instituto? Esta web interactiva propone al alumnado de Matemáticas II de 2.º de Bachillerato investigar la pregunta mediante simulaciones. El juego también plantea una segunda cuestión: si ya sabemos que una jugada ha terminado en premio, ¿de qué caja es más probable que proceda?

## Cómo funciona la tómbola

En cada jugada, una ruleta elige entre dos cajas. De la caja elegida se extrae al azar una tarjeta numerada del 1 al 6. Después se devuelve la tarjeta, de modo que la composición de las cajas se mantiene en todas las jugadas.

| Caja | Probabilidad inicial de elegirla | Tarjetas con premio | Probabilidad de premio al elegirla |
| --- | ---: | --- | ---: |
| A | 20 % | 2, 4 y 6 | 1/2 |
| B | 80 % | 6 | 1/6 |

La caja A ofrece más oportunidades de ganar en cada extracción, pero la ruleta elige B con mayor frecuencia. ¿Cuál de los dos efectos pesa más en el reparto de premios?

## Qué se puede explorar

- **Simulación de jugadas.** Se puede ajustar la probabilidad de elegir A y simular entre 1 y 50 000 jugadas. La tabla de recuento muestra los premios y las jugadas sin premio de cada caja.
- **Convergencia.** La gráfica sigue las frecuencias relativas acumuladas del total de premios y de la aportación de cada caja. La opción «Mostrar teoría» permite formular una predicción antes de contrastarla con el modelo.
- **Efecto de la ruleta.** Esta vista permite investigar con qué reparto de la ruleta las dos cajas aportan la misma proporción de premios al total de jugadas.
- **Variabilidad entre réplicas.** El historial permite comparar simulaciones con los mismos ajustes. Repetir el experimento con 60, 600 y 6 000 jugadas ayuda a discutir cómo cambia la dispersión de los resultados.

## Dos preguntas, dos denominadores

El recuento por caja permite conectar las frecuencias observadas con la probabilidad condicionada y el teorema de Bayes. Para estimar la probabilidad de **ganar al elegir A**, se divide el número de premios de A entre todas las jugadas en A. Para estimar la probabilidad de **haber elegido A sabiendo que hubo premio**, se usa el mismo numerador y se divide entre todos los premios de ambas cajas.

La sección «Preguntas para explorar» ofrece pistas para justificar cuántos premios preparar, interpretar las diferencias entre réplicas y explicar de dónde suelen proceder los premios.
