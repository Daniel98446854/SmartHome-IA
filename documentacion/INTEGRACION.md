# Integración Adventure v1.0

El proyecto combina las escenas SVG proporcionadas para First Person (con una escena de estudio añadida) y los módulos de IA de HomePlan v0.4. Los modelos y datos de Daniel se conservan sin alterar.

Flujo: mapa → ruta A* → llegada a habitación → confirmación → vista interior → comando → estado compartido → mapa e historial. El mapa emplea una cuadrícula de 36×30 celdas, con obstáculos derivados del mobiliario y aberturas de dos celdas. Los 22 dispositivos pertenecen a nueve ambientes; la cámara y el micrófono envían comandos al integrador únicamente durante la vista interior. Las automatizaciones globales son reglas predefinidas, no aprendizaje por refuerzo. El consumo es una estimación mediante valores nominales ficticios.

Ver README para arranque, comandos, limitaciones y pruebas.
