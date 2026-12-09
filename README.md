# RedSocialUTT

Repositorio del proyecto **RedSocialUTT**, una aplicación web organizada como monorepo que integra un frontend desarrollado con Next.js y una API backend desarrollada con NestJS. La administración de paquetes y la ejecución de tareas se gestionan mediante pnpm y Turborepo.

**Repositorio remoto:** https://github.com/Yeveexd/redsocialutt

---

## Índice

- [1. Descripción del proyecto](#1-descripción-del-proyecto)
- [1.1 Unidad 1](#11-unidad-1)
- [2. Control de versiones](#2-control-de-versiones)
- [3. Unidad 2: Configuración del entorno de versionamiento](#3-unidad-2-configuración-del-entorno-de-versionamiento)
- [4. Estructura del repositorio](#4-estructura-del-repositorio)
- [5. Instalación](#5-instalación)
- [6. Ejecución en desarrollo](#6-ejecución-en-desarrollo)
- [7. Flujo de trabajo con Git](#7-flujo-de-trabajo-con-git)
- [8. Seguridad y buenas prácticas](#8-seguridad-y-buenas-prácticas)
- [9. Diccionario de datos](#9-diccionario-de-datos)
- [10. DER](#10-der-diagrama-entidad-relación)
- [11. Arquitectura](#11-arquitectura)
- [12. Maquetacion y prototipado](#12-maquetaciòn-y-prototipado)
- [13. Casos de uso](#13-casos-de-uso)
- [14. Unidad 3 y 4](#14-unidad-3-y-4)

---

## 1. Descripción del proyecto

RedSocialUTT es un proyecto de aplicación web con arquitectura cliente-servidor, dividido en dos aplicaciones principales:

- **Frontend:** Next.js, encargado de la interfaz de usuario.
- **Backend:** NestJS, encargado de la lógica del servidor y de exponer los endpoints de la API.

El repositorio utiliza una estructura monorepo para centralizar el código fuente, las dependencias y la configuración de las aplicaciones.

### Tecnologías principales

| Tecnología  | Función                                            |
| ----------- | -------------------------------------------------- |
| Git         | Control de versiones distribuido                   |
| GitHub      | Alojamiento remoto y colaboración                  |
| Node.js 22+ | Entorno de ejecución de JavaScript                 |
| pnpm 10+    | Administración de paquetes                         |
| Next.js     | Desarrollo del frontend                            |
| NestJS      | Desarrollo de la API                               |
| Turborepo   | Orquestación y optimización de tareas del monorepo |
| TypeScript  | Tipado estático del código                         |

---

## 1.1 Unidad 1

## Problemática

En el entorno universitario actual, existe una notable fragmentación en la comunicación entre estudiantes de diferentes carreras y facultades. Esta falta de interacción interdisciplinaria limita significativamente el desarrollo de habilidades sociales en los alumnos, las cuales son igual o más importantes que el conocimiento técnico para su futuro crecimiento profesional.

Aunado a esto, cuando surge la necesidad de colaborar, tanto alumnos como profesores suelen sentirse inseguros al tener que compartir información de contacto personal con personas ajenas a su círculo cercano. Esta falta de privacidad frena la creación de redes de apoyo puramente académicas.

Finalmente, los canales de comunicación vigentes resultan ineficientes para la difusión de información inmediata. Los avisos críticos como la inasistencia imprevista de un docente, cambios logísticos de último minuto, anuncios administrativos o eventos del campus sufren retrasos considerables, lo que genera desinformación, pérdida de tiempo y contratiempos para toda la comunidad escolar.

En nuestra institución existe una realidad innegable: ocurren cambios muy repentinos en la agenda académica. Aunado a esto, es evidente el aislamiento social por parte de los estudiantes; un fenómeno que en la carrera de TI se acentúa aún más. Los alumnos de otras disciplinas lo notan, lo cual en ocasiones resulta en motivos de burla. Esta situación se hace todavía más evidente durante los eventos universitarios, a los cuales asiste la mayoría de las carreras, con excepción de TI.

## Objetivo general

Desarrollar e implementar una plataforma digital integral de comunicación para la comunidad universitaria, diseñada para centralizar la difusión de avisos oficiales en tiempo real y proveer espacios virtuales seguros de colaboración. Este sistema tiene como propósito principal mitigar el aislamiento y la fragmentación social entre facultades con especial énfasis en contrarrestar el rezago de interacción en carreras tecnológicas, fomentando así el trabajo interdisciplinario, el desarrollo de habilidades blandas y la creación de redes de apoyo académico, garantizando en todo momento la privacidad de los datos personales de alumnos y docentes.

## Objetivos específicos

1. Desarrollar una plataforma digital que permita la comunicación entre estudiantes de diferentes carreras y facultades de la universidad, facilitando la interacción interdisciplinaria.
2. Implementar un sistema de notificaciones en tiempo real para difundir avisos críticos, cambios de última hora, anuncios administrativos y eventos del campus, reduciendo la desinformación en la comunidad estudiantil.
3. Diseñar un mecanismo de privacidad que permita a los usuarios compartir información de contacto de manera segura y controlada, fomentando la creación de redes de apoyo académico sin comprometer la seguridad personal.
4. Crear espacios virtuales de colaboración por carrera, materia y proyectos interdisciplinarios que promuevan el intercambio de conocimientos y el trabajo en equipo entre estudiantes.
5. Realizar pruebas de usabilidad con al menos 50 estudiantes de diferentes carreras para validar la funcionalidad de la plataforma antes de implementarla.

## Justificación

El presente proyecto surge de la necesidad imperante de fortalecer el tejido social y la comunicación interna en la Universidad Tecnológica de Torreón (UTT). En la actualidad, el aislamiento interdisciplinario particularmente notable en las carreras del área de TI representa un obstáculo para el desarrollo integral de los alumnos. En el ámbito profesional moderno, las habilidades blandas (soft skills), como la comunicación asertiva, el trabajo en equipo y la creación de redes de contacto (networking), son tan determinantes como el conocimiento técnico. Por lo tanto, proveer una herramienta que rompa las barreras entre facultades es fundamental para formar egresados más competitivos y socialmente integrados.

Además de la integración social, el proyecto se justifica por la necesidad de salvaguardar la privacidad de la comunidad universitaria. Los medios de comunicación actuales, como aplicaciones de mensajería instantánea, obligan a estudiantes y profesores a exponer sus números telefónicos o perfiles personales para asuntos netamente académicos. Esta plataforma elimina dicha vulnerabilidad al ofrecer un canal institucional, seguro y delimitado, donde la colaboración no exige el sacrificio de la privacidad personal.

Por otro lado, a nivel logístico e institucional, la falta de un canal directo y centralizado genera constantes ineficiencias. La implementación de este sistema de notificaciones en tiempo real beneficiará directamente el aprovechamiento del tiempo en el campus. Permitirá que tanto el cuerpo docente como el estudiantado gestionen mejor sus horarios ante eventualidades, ausencias, cambios de aula o emergencias institucionales, mitigando la desinformación y el rezago de avisos críticos.

## Alcances y limitaciones

**Cómo alcances de la aplicación, se han fijado lo siguiente:**

1. **Módulo de Autenticación y Control de Acceso:** Sistema de inicio de sesión seguro restringido exclusivamente a la comunidad universitaria mediante validación de correo institucional y contraseña.
2. **Módulo de Roles y Permisos de Usuario:** Sistema de gestión de roles (usuario estándar y administrador) que define los niveles de acceso dentro de la plataforma, permitiendo a los administradores moderar publicaciones, gestionar reportes de contenido inapropiado y supervisar la actividad en los espacios de colaboración.
3. **Módulo de Avisos y Difusión Institucional:** Sistema de publicación para avisos críticos, eventos y cambios de agenda con notificaciones inmediatas a los usuarios.
4. **Módulo de Colaboración e Interacción Académica:** Espacios virtuales y foros para la creación de publicaciones con soporte para contenido multimedia (imágenes, documentos y videos).
5. **Módulo de Mensajería y Privacidad:** Salas de chat privadas y canales que permiten la interacción directa entre alumnos y docentes sin exponer números telefónicos ni datos de contacto personal con roles de usuario (administrador y miembro) para la organización de grupos de chat privados.
6. **Módulo de Perfil e Interacción de Usuarios:** Entorno personalizable destinado a gestionar la identidad digital del alumno mediante la edición de biografía, avatar y datos visibles, incluyendo también opciones para mostrar un perfil como privado o público mediante el clic de un botón. Incluye un sistema de solicitudes de amistad para la interacción fluida entre estudiantes de distintas facultades.
7. **Módulo de Búsqueda:** Herramienta para encontrar contenido rápidamente dentro de la plataforma. Permite buscar perfiles de estudiantes, publicaciones y grupos o comunidades que tengan visibilidad pública.
8. **Módulo “home” para el usuario:** Pantalla que el usuario verá primero al acceder a la red social en la que podrá observar publicaciones recientes de otros usuarios y notificaciones.
9. **Base de datos:** Uso de una base de datos relacional SQL mediante PostgreSQL para gestionar las distintas entidades del proyecto, sus relaciones y el almacenamiento de la información asociada a cada una de ellas. Asimismo, permitirá gestionar las referencias a los archivos multimedia utilizados en la plataforma, como imágenes y vídeos.

**Para las limitaciones:**

1. **Recursos técnicos:** El desarrollo dependerá de la infraestructura tecnológica disponible en la institución y de las limitaciones presupuestales del proyecto académico, lo que podría restringir funcionalidades avanzadas como inteligencia artificial o analítica de datos compleja.
2. **Cobertura inicial:** La implementación piloto se limitará a un grupo controlado de usuarios, por lo que no estará disponible para toda la población estudiantil de la UTT durante la fase de validación.
3. **Integración con sistemas existentes:** La plataforma no se integrará inicialmente con otros sistemas institucionales (como plataformas de gestión académica o bibliotecas digitales), funcionando como un sistema independiente.
4. **Soporte técnico post-implementación:** Al ser un proyecto académico, el equipo no se compromete a mantener y/o dar soporte post despliegue.
5. **Moderación de contenido:** Debido a las limitaciones de tiempo, personal y recursos del proyecto, no se implementará un sistema automatizado de moderación de contenido (basado en IA o filtros avanzados). El control de publicaciones dependerá de un sistema básico de reportes por parte de los usuarios y revisión manual por administradores, así como del reglamento de uso aceptado al registrarse, sin garantizar cobertura total contra contenido inapropiado.

## Requisitos funcionales y no funcionales

**Requisitos funcionales:**

1. **Autenticación:** El sistema debe permitir el registro e inicio de sesión de usuarios utilizando su correo institucional asignando roles específicos (estudiante, docente, administrador).
2. **Privacidad:** El sistema debe permitir a los usuarios configurar qué información académica es pública en su perfil, ocultando por defecto datos de contacto (teléfono y correo personal).
3. **Gestión de avisos:** Los docentes y administradores deben poder publicar avisos institucionales (cambios de horario, ausencias, eventos) clasificándolos por grado, carrera o alcance general.
4. **Notificaciones:** El sistema debe enviar notificaciones en tiempo real a los usuarios correspondientes cuando se publique un aviso crítico clasificado como urgente.
5. **Interacción social:** El sistema debe contar con un muro general y muros específicos donde los estudiantes puedan publicar contenido multimedios.
6. **Grupos de trabajo:** Los usuarios deben poder crear espacios virtuales (grupos) cerrados para proyectos específicos permitiendo la integración de alumnos de distintas carreras en la universidad.
7. **Directorio academico:** El sistema debe incluir un buscador interno que permita localizar estudiantes o profesores por nombre, carrera o habilidades sin revelar información de contacto privado.
8. **Chats privados:** El sistema permitirá la creación de salas privadas entre usuarios en la que puedan intercambiar mensajes, fotos y videos así como información de la plataforma.
9. **Solicitud de amistad:** El sistema deberá permitir a los usuarios gestionar su interacción con otros usuarios mediante relaciones catalogadas como amistades, teniendo completa libertad de rechazar o aceptar las solicitudes de otros usuarios.
10. **Reportes:** El sistema deberá permitir reportar contenido como posts, videos o comentarios indebidos para mantener un control de los mismos.
11. **Bloquear:** El sistema permitirá bloquear a otros usuarios, lo que automáticamente evitará mostrar el contenido del usuario bloqueado al que lo bloqueo.

**Requisitos no funcionales:**

1. **Usabilidad:** La interfaz debe de ser intuitiva para que el usuario nuevo pueda publicar o leer un aviso en un máximo de 3 clicks tras iniciar sesión.
2. **Desempeño:** Las notificaciones de avisos urgentes deben distribuirse mediante tecnologías de websockets, reflejándose en las pantallas de los usuarios activos en menos de 3 segundos.
3. **Arquitectura de datos:** La persistencia de datos debe gestionarse mediante una base de datos relacional (postgresql) para garantizar la integridad referencial entre usuarios, carreras y publicaciones.
4. **Tecnología frontend:** La interfaz de usuario debe estar desarrollada con react y nextjs, utilizando tailwind css, para asegurar un diseño responsivo, adaptable a dispositivos móviles y de escritorio.
5. **Seguridad:** Las contraseñas deben de almacenarse encriptadas en la base de datos y la comunicación cliente-servidor debe estar protegida mediante tokens JWT.
6. **Despliegue (infraestructura):** El sistema debe estar diseñado para ser alojado temporalmente en plataformas de capa gratuita como vercel para el frontend y supabase para postgresql durante la fase de prueba.
7. **Disponibilidad:** La plataforma debe estar disponible un 90% del tiempo.
8. **Escalabilidad:** La plataforma deberá albergar 60 usuarios activos simultáneamente sin ralentizar el rendimiento de la plataforma.

## Tabla de riesgos

| ID  | RIESGO                                         | CONSECUENCIA                                                                                                                        | VALOR   | SOLUCIÓN                                                                                                                                                                           | R          |
| --- | ---------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| R1  | Tiempo de entrega fijo                         | Entregar un proyecto incompleto o que no cumpla con lo establecido                                                                  | Crítico | Es un riesgo a aceptar                                                                                                                                                             | Aceptar    |
| R2  | Difusion de informacion sensible               | Usuarios tienen acceso a información de otros usuarios sin su consentimiento                                                        | Medio   | Cada usuario tendrá la capacidad de elegir qué información mostrar                                                                                                                 | Evitar     |
| R3  | Falta de organización                          | No cumplir con objetivos específicos o tiempos de entrega                                                                           | Crítico | Reuniones para revisión de progreso                                                                                                                                                | Evitar     |
| R4  | Falta de respaldo durante el desarrollo        | Pérdida del progreso                                                                                                                | Alto    | Buena práctica y uso de git                                                                                                                                                        | Evitar     |
| R5  | Falta de familiaridad con el stack tecnológico | Pérdida de tiempo excesiva en aprender las herramientas                                                                             | Medio   | Organizar la información aprendida en vez de leer sin rumbo                                                                                                                        | Mitigar    |
| R6  | Contenido indebido                             | Difusión de material multimedia inapropiado                                                                                         | Medio   | Gestión por parte de usuarios administrativos en la plataforma                                                                                                                     | Mitigar    |
| R7  | Alcance desmedido                              | No planificar bien y desviarse del desarrollo planeado                                                                              | Alto    | Definir un mvp estricto, priorizando módulos                                                                                                                                       | Evitar     |
| R8  | Inconsistencia relacional en la base de datos  | Errores severos al cruzar información de usuarios, avisos y facultades, obligando a reescribir el backend a mitad del cuatrimestre. | Bajo    | Diseñar y validar minuciosamente el diagrama entidad-relación de postgresql antes de programar los modelos o controladores.                                                        | Mitigar    |
| R9  | Costos de alojamiento e infraestructura        | Imposibilidad de presentar el proyecto en vivo por falta de presupuesto para pagar servidores o la base de datos.                   | Medio   | Aprovechar exclusivamente capas gratuitas: desplegar el frontend de next.js en vercel, usar servicios como supabase para alojar postgresql sin costo.                              | Transferir |
| R10 | Baja participación en la validación            | No alcanzar la meta de 50 estudiantes utilizando la plataforma, debilitando la fase de pruebas del proyecto.                        | Bajo    | Realizar pruebas por fases controladas, comenzando directamente con los compañeros de semestre, y utilizar conexiones personales en otras carreras para asegurar el número mínimo. | Mitigar    |

## Justificación de la metodología de trabajo, Roles de equipo, tecnologías y herramientas

**Metodología:** SCRUM  
Permite desarrollar el proyecto en iteraciones cortas (Sprints), facilitando la adaptación a cambios, la entrega continua de funcionalidades y la mejora constante del producto. Es una metodología ideal para proyectos ágiles como una red social.

**Roles y tareas de equipo:**

1. **Santiago Torres Yeverino:** Desarrollo Frontend. Responsable de los módulos de Foros de Interacción Académica, Sistema de Publicación de Avisos y Búsqueda y Home.
2. **Ángel Domínguez López:** Desarrollo Frontend. Responsable de los módulos de Chats Privados y Perfil, así como de la experiencia de usuario en la navegación principal de la plataforma.
3. **Joel Javier Cabrales González:** Desarrollo Backend. Responsable de la autenticación de usuarios, validación de credenciales y asignación de roles, así como del diseño de middlewares para la seguridad y control de acceso de la plataforma. Encargado también de los módulos de Notificaciones, Avisos e Interacciones y Home, garantizando que la información crítica llegue en tiempo real a los usuarios correspondientes.
4. **Carlo Dávila Prado:** Desarrollo Backend y Base de Datos. Responsable del diseño e implementación de la base de datos relacional, definiendo las entidades, relaciones y estructuras necesarias para el almacenamiento de información y contenido multimedia. Encargado también de los módulos de Chats Privados, Interacción de Usuarios, Motor de Búsqueda.

**Plan de contingencia**

1. Si un integrante no puede avanzar en su módulo por carga académica o imprevistos, el equipo reasignará temporalmente sus tareas más críticas entre los demás miembros, priorizando siempre los módulos del MVP.
2. Todo el código se mantendrá en ramas independientes por integrante dentro del repositorio de GitHub, con documentación mínima por función, de modo que cualquier miembro pueda retomar el trabajo de otro sin depender de una sola persona (mitiga R4).
3. Se realizarán reuniones de seguimiento semanales (vía Discord) para detectar retrasos de forma temprana y ajustar el alcance del sprint en curso antes de que el atraso se vuelva crítico (mitiga R3).
4. En caso de que un módulo no pueda completarse dentro del tiempo fijo del proyecto (R1), se dará prioridad a los módulos definidos como MVP (Autenticación, Avisos, Perfil y Home), dejando como opcionales las funciones secundarias como Búsqueda avanzada o personalización de perfil.

**Tecnologías:**

**Frontend: React-NextJS-TailwindCSS**

1. **React:** Es una biblioteca para el diseño moderno de plataformas web con componentes reutilizables.
2. **NextJS:** Framework que ofrece SSR para mejorar el posicionamiento del SEO, routing fácil y optimización automática, todo esto para que el servidor procese lo más pesado y sea más rápido.
3. **TailwindCSS:** CSS utilitario que acelera el desarrollo y mantiene consistencia en el diseño, entre páginas, para tener una paleta de colores amigable al usuario.

**Backend: NestJS-PrismaORM**

1. **NestJS:** Es un framework estructurado con TypeScript, escalable y con arquitectura modular, ya que al ser una plataforma medianamente grande, necesitamos una buena base en donde empezar y terminar.
2. **PrismaORM:** ORM moderno con tipado automático, migraciones fáciles y query builder intuitivo, nos sirve para hacer menos código SQL, una mayor rapidez y un mantenimiento sencillo, perfecto para el contexto de una red social, donde todo está relacionado y sobre todo hay varios módulos con bastante código.

**DB: PostgreSQL-S3 storage**

1. **PostgreSQL:** Es una base de datos relacional (SQL) robusta, gratuita y con mucha facilidad para hacer hacer las relaciones.
2. **S3 storage:** Almacenamiento escalable y económico para archivos multimedia, en la red social se podrán subir imágenes, video cortos y publicaciones de texto, el S3 storage nos dará una facilidad para a la hora de guardar dichos archivos.

**Administrador de tareas: Notion**

1. Es un software gratuito, flexible que permite organizar roles e incluso tareas de una manera fácil e intuitiva.

**Reuniones: Discord**

1. Es un software gratuito de igual manera, permite llamadas para las reuniones que hagamos y crear servidores con canales organizados por temas variados.

**Control de versiones:**

1. **Git:** Es un software de versionamiento local, un estándar en la industria del desarrollo de software y que facilita el trabajo que tiene varias versiones.
2. **Github:** Plataforma web que facilita el desarrollo de software en equipo, tiene herramientas para hacer branching y que cada miembro pueda trabajar en ciertos módulos diferente al mismo tiempo, evitando errores en una rama principal y testeando componentes antes de usarlos en la principal.

**Maquetación:**

1. **Figma:** Software de diseño y prototipado que permite crear y maquetar interfaces de manera sencilla y flexible. Ofrece diversos recursos y herramientas nativas, además de una amplia variedad de componentes y recursos creados y compartidos por su comunidad.

**Herramientas de Trabajo:**

1. **Visual Studio Code y Antigravity:** Entornos de desarrollo versátiles que proporcionan las herramientas necesarias para la programación y gestión del código del proyecto. Permiten ampliar sus funcionalidades mediante extensiones y herramientas adicionales, facilitando el desarrollo con tecnologías como React y TypeScript. Antigravity también incorpora herramientas de desarrollo asistidas por inteligencia artificial.
2. **Supabase:** Plataforma que se utilizará para la implementación y gestión de la base de datos mediante PostgreSQL. Además, proporciona herramientas complementarias para la gestión del proyecto, como almacenamiento de archivos y APIs. Su plan gratuito ofrece recursos suficientes para las etapas iniciales de desarrollo y pruebas, incluyendo actualmente 500 MB de base de datos y 1 GB de almacenamiento de archivos.
3. **Vercel:** Plataforma de cloud hosting diseñada para que los desarrolladores puedan alojar, gestionar y publicar aplicaciones web.
4. **Draw.io:** Herramienta que se usará para crear los diagramas del proyecto, por ejemplo, los diagramas de casos de uso, de clase, de secuencia, etc, gratuito, fácil de usar y donde se puede colaborar en equipo, lo que facilitará el trabajo.

**Arquitectura:** Monorepo o arquitectura hexagonal, con modelo MVC.

## Separación del proyecto en tareas

| ID      | TAREA TÉCNICA                                                                                                             | ESFUERZO | DEPENDENCIAS     | CRITERIO DE TERMINADO (DoD)                                                                                                                                |
| ------- | ------------------------------------------------------------------------------------------------------------------------- | -------- | ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| BD-01   | Modelado y aplicación de las migraciones DDL enfocadas en las entidades principales                                       | 5 SP     | Ninguna          | Tablas creadas en PostgreSQL con claves primarias UUID/Serial, llaves foráneas, índices de búsqueda y restricciones de integridad ejecutadas sin errores.  |
| BD-02   | Configuración de Prisma ORM y cliente de conexión a la base de datos                                                      | 3 SP     | BD-01            | Esquema de Prisma sincronizado con la base de datos y cliente exportado como Singleton para el backend.                                                    |
| BD-03   | Integración del servicio de almacenamiento S3/Supabase Storage para archivos multimedia                                   | 5 SP     | BD-01            | Bucket configurado para carga de imágenes y videos cortos con retorno de URLs públicas accesibles.                                                         |
| AUTH-01 | Configuración del flujo OpenID Connect / OAuth 2.0 con Microsoft Entra ID para permitir únicamente accesos corporativos.  | 8 SP     | BD-02            | El cliente redirige al login de Microsoft, y el backend valida correctamente el token JWT asegurando que pertenezca estrictamente al dominio @utt.edu.mx . |
| AUTH-02 | Implementación de filtros y middlewares en NestJS para denegar el registro de correos externos o ajenos a la universidad. | 5 SP     | AUTH-01          | Cualquier intento de autenticación con un correo externo es rechazado automáticamente por el servidor con código de acceso no autorizado.                  |
| ROL-01  | Desarrollo de middlewares para control de acceso basado en roles (RBAC)                                                   | 5 SP     | AUTH-01          | Middlewares protegiendo rutas según roles de estudiante, docente y administrador.                                                                          |
| ROL-02  | Panel de administración para gestión de usuarios y moderación de permisos                                                 | 8 SP     | ROL-01           | Interfaz administrativa funcional para asignar roles, deshabilitar cuentas o promover usuarios.                                                            |
| ROL-03  | Sistema de reporte de contenidos indebidos y revisión manual                                                              | 5 SP     | ROL-02           | Flujo completo de reporte por usuarios y panel para aprobación o eliminación por administradores.                                                          |
| HOME-01 | Diseño y maqueta responsiva de la pantalla principal (Home)                                                               | 5 SP     | Ninguna          | Vista principal implementada en Next.js/Tailwind con paleta verde institucional y componentes base.                                                        |
| HOME-02 | Integración del feed de publicaciones recientes y notificaciones rápidas en la Home                                       | 5 SP     | HOME-01, POST-01 | Carga dinámica de publicaciones e historial de avisos integrada correctamente con el backend.                                                              |
| AVIS-01 | Módulo de publicación de avisos institucionales urgentes con WebSockets                                                   | 8 SP     | ROL-01, BD-02    | Difusión de avisos críticos reflejada en tiempo real (<3 seg) en pantallas de usuarios activos.                                                            |
| POST-01 | Endpoints y lógica de negocio para creación, lectura y eliminación de publicaciones                                       | 8 SP     | BD-02, BD-03     | CRUD de posts funcional aceptando texto, imágenes y video con persistencia en PostgreSQL.                                                                  |
| POST-02 | Componentes frontend para creación de publicaciones con soporte multimedia                                                | 5 SP     | POST-01          | Formulario e interfaz gráfica con vista previa de archivos multimedia antes de publicar.                                                                   |
| POST-03 | Módulo de comentarios e interacciones (reacciones) en publicaciones                                                       | 5 SP     | POST-01          | Sección de comentarios en hilo y contador de reacciones actualizado dinámicamente.                                                                         |
| POST-04 | Creación y gestión de espacios de trabajo y foros de interacción académica                                                | 8 SP     | POST-01          | Foros cerrados por asignatura o carrera donde los miembros pueden interactuar colaborativamente.                                                           |
| PERF-01 | Diseño y configuración del perfil del estudiante con gestión de privacidad                                                | 5 SP     | AUTH-01          | Vista de perfil editable con toggle para cambiar visibilidad entre público y privado.                                                                      |
| PERF-02 | Sistema de solicitudes de amistad y gestión de contactos                                                                  | 5 SP     | PERF-01          | Envío, aceptación y rechazo de solicitudes de amistad funcional con actualización de lista.                                                                |
| PERF-03 | Lógica de bloqueo de usuarios e invisibilidad de contenidos                                                               | 3 SP     | PERF-01          | Acción de bloqueo que oculta mutuamente perfiles, mensajes y publicaciones entre usuarios.                                                                 |
| CHAT-01 | Implementación del servidor de WebSockets para salas de chat privadas                                                     | 8 SP     | AUTH-01, BD-02   | Servidor Socket.io gestionando conexiones seguras y persistencia de mensajes.                                                                              |
| CHAT-02 | Interfaz frontend para salas de chat individual y envío de adjuntos                                                       | 5 SP     | CHAT-01, BD-03   | UI de chat en tiempo real con soporte para intercambio de mensajes y multimedia.                                                                           |
| CHAT-03 | Creación y administración de canales de chat grupales                                                                     | 5 SP     | CHAT-01          | Creación de chats grupales con asignación de roles de administrador y miembros.                                                                            |
| BUSQ-01 | Motor de búsqueda de directorio académico y perfiles públicos                                                             | 5 SP     | BD-01, PERF-01   | Consultas optimizadas para buscar usuarios por nombre, carrera o habilidades sin revelar datos privados.                                                   |
| BUSQ-02 | Buscador global de publicaciones, grupos y comunidades públicas                                                           | 5 SP     | BUSQ-01, POST-01 | Filtros de búsqueda funcionales para localizar grupos públicos y contenidos en la plataforma.                                                              |

## Cronograma del Proyecto "coyotegram"

**Fase 1: Infraestructura, Base de Datos y Autenticación (Semana 1 y 2: 5 al 16 de octubre)**

1. **Backend (Javier y Carlo):** Modelado DDL (BD-01), configuración de Prisma (BD-02) y configuración de Supabase/S3 (BD-03). Integración del flujo OpenID Connect con Microsoft Entra ID (AUTH-01 actualizada) y middlewares de validación @utt.edu.mx (AUTH-02 actualizada).
2. **Frontend (Santiago y Ángel):** Inicialización del proyecto en Next.js, configuración de Tailwind con la paleta verde institucional y maquetación de la pantalla Home (HOME-01).

**Fase 2: Roles de Usuario y Core de Publicaciones (Semana 3 y 4: 17 al 30 de octubre)**

1. **Backend:** Desarrollo de middlewares para Control de Acceso Basado en Roles (ROL-01) y creación de endpoints/lógica para publicaciones (POST-01).
2. **Frontend:** Interfaz administrativa de roles (ROL-02) e integración del feed de publicaciones recientes en el Home (HOME-02). Componentes para la creación de publicaciones multimedia (POST-02).

**Fase 3: Interacciones, Perfiles y Buscador (Semana 5 y 6: 31 de octubre al 13 de noviembre)**

1. **Backend / Frontend:** Módulo de comentarios e interacciones (POST-03) y creación de foros cerrados por asignatura (POST-04). Diseño y configuración del perfil del estudiante con gestión de privacidad (PERF-01).
2. **Backend / Frontend:** Sistema de solicitudes de amistad (PERF-02), lógica de bloqueo (PERF-03) e implementación del motor de búsqueda académico (BUSQ-01) y global (BUSQ-02).

**Fase 4: Tiempo Real y Chats Privados (Semana 7 y 8: 14 al 27 de noviembre)**

1. **Backend:** Implementación del servidor de WebSockets para salas de chat privadas (CHAT-01) y difusión de avisos críticos institucionales (AVIS-01). Creación de canales grupales (CHAT-03).
2. **Frontend:** UI del chat en tiempo real con soporte multimedia (CHAT-02) y reflejo de alertas en la pantalla en menos de 3 segundos (AVIS-01). Sistema de reporte de contenidos indebidos (ROL-03).

**Fase 5: Pruebas, Despliegue y Cierre (Semana 9 y 10: 28 de noviembre al 5 de diciembre)**

1. **Todo el equipo:** Pruebas integrales de flujo completo (Login > Publicar > Chat). Corrección de bugs encontrados.
2. **Todo el equipo:** Despliegue del Frontend (ej. Vercel) y Backend/BD. Preparación de la presentación final y entrega formal del proyecto para la materia.

## Patrones de diseño

1. **Singleton (Creacional)**
   - **Área de aplicación:** En el conector hacia la base de datos mediante PostgreSQL o Prisma, así como en los clientes de protocolos HTTP y WebSocket.
   - **Solución a la problemática:** Generar un enlace nuevo hacia la base de datos o instanciar un cliente en cada solicitud provocaría el agotamiento del grupo de conexiones del servidor de forma acelerada.
   - **Implementación:** Se establece un objeto único y compartido a lo largo de toda la ejecución del entorno backend.

2. **Repository Pattern (Estructural / Arquitectónico)**
   - **Área de aplicación:** En la capa lógica de persistencia del backend encargada del manejo directo de entidades (usuarios, publicaciones y reacciones).
   - **Solución a la problemática:** Acoplar sentencias de SQL o controladores de Prisma dentro de los endpoints dificulta las pruebas unitarias, el mantenimiento y la reutilización del software.
   - **Implementación:** Se construye un componente abstracto intermedio que centraliza el acceso a las fuentes de información.

3. **Observer / Pub-Sub (De Comportamiento)**
   - **Área de aplicación:** En el módulo de alertas instantáneas, reacciones y actualización dinámica del feed mediante WebSockets o Socket.io.
   - **Solución a la problemática:** Evita que el cliente que ejecuta una interacción tenga que gestionar directamente la actualización del panel de avisos o la interfaz de terceros de manera vinculada.
   - **Implementación:** Separa la causa del resultado, transmitiendo la novedad para que los suscriptores respondan automáticamente.

4. **Custom Hooks (Patrón Específico de React)**
   - **Área de aplicación:** En la interfaz web y la aplicación móvil cliente desarrolladas con React Native.
   - **Solución a la problemática:** La integración directa de peticiones HTTP, el control de errores y la gestión de estados de carga en los componentes de la interfaz obstaculiza la mantenibilidad y ensucia el código visual.
   - **Implementación:** Se abstrae la lógica de comunicación y estado dentro de funciones modulares reutilizables.

## Definición de contenido

**Flujo de usuario estándar:**
Al ingresar a la aplicación, el usuario será recibido por una interfaz con tonalidades verdes. En esta pantalla inicial visualizará un panel de bienvenida que ofrecerá el acceso mediante el botón de Iniciar sesión con cuenta institucional.

Al seleccionar esta opción, el sistema activará el protocolo de autenticación federada, requiriendo que el usuario introduzca sus credenciales oficiales de la universidad (bajo el dominio @utt.edu.mx). El servidor validará de forma estricta que el correo pertenezca a la comunidad activa; si la cuenta es externa o no cumple con el dominio requerido, el acceso será denegado automáticamente, garantizando la seguridad y exclusividad del entorno.

En su primer ingreso exitoso, el sistema redirigirá al usuario a una pantalla breve de configuración inicial de perfil, donde podrá indicar su carrera correspondiente, ajustar la privacidad de su perfil como público o privado, y opcionalmente cargar una imagen o avatar desde su dispositivo.

Una vez configurado, el usuario accederá al módulo principal (Home). En esta pantalla se mostrará el flujo de publicaciones de la comunidad y un menú de navegación rápido que le permitirá acceder a otras secciones de la plataforma a un solo clic, tales como mensajería, notificaciones, búsqueda, perfil y videos.

Dentro de este módulo principal, el usuario tendrá la posibilidad de crear sus propias publicaciones o explorar las del resto de la comunidad. Cada publicación incluirá el nombre y la foto de perfil del autor, el contenido (que puede constar de texto, imágenes o videos) y un menú de interacción con opciones para dar "me gusta", dislike, compartir, comentar o reportar.

En caso de que la plataforma aún no cuente con contenido al momento del ingreso, la pantalla se mostrará vacía y exhibirá el mensaje: “¡Sé el primero!”.

Al seleccionar el ícono de mensajería, el usuario será redirigido a una pantalla donde se listarán sus conversaciones, ordenadas cronológicamente desde la más reciente hasta la más antigua. Esta sección llevará el encabezado "Chats privados". Cada conversación se presentará en formato de tarjeta (card), la cual incluirá: la fotografía del contacto, su nombre y el último mensaje enviado o recibido. En la esquina superior se ubicará un menú desplegable (ícono de tres puntos) para la gestión de los chats, ofreciendo las opciones de: fijar, archivar o eliminar. Cabe destacar que la interfaz de mensajería está enfocada estrictamente en la comunicación. Además del envío de mensajes de texto, las únicas opciones disponibles serán compartir imágenes o videos desde el dispositivo del usuario, por lo que el apartado carecerá de opciones de personalización visual.

Asimismo, el usuario tendrá la posibilidad de crear chats grupales exclusivamente con sus amigos (es decir, usuarios a los que siga). Estos grupos no tendrán un límite de participantes y serán completamente inaccesibles para cualquier persona que no forme parte de la red de amigos de alguno de los administradores del grupo.

El acceso a las notificaciones estará disponible en la pantalla principal (Home) o dentro del apartado de chats, representado por un ícono de campana en la esquina superior. Las notificaciones se dividen en dos categorías principales:

1. **Avisos oficiales:** Provendrán de un canal institucional de la universidad, al cual todos los estudiantes tendrán acceso. Este canal estará dedicado en su totalidad a la difusión de avisos y será unidireccional, permitiendo el envío de mensajes únicamente al personal autorizado.
2. **Interacciones sociales:** Se presentarán como tarjetas (cards) ordenadas de manera descendente (de la más reciente a la más antigua). Estas notificarán al usuario sobre interacciones con su contenido, tales como nuevos comentarios, publicaciones compartidas, "Me gusta" o "No me gusta".

Se accederá a través del ícono de lupa. Esta herramienta permitirá al usuario localizar a otras personas mediante su nombre, así como buscar publicaciones o videos específicos utilizando palabras clave presentes en sus descripciones.

Esta pantalla mostrará el perfil detallado del usuario, abarcando su información básica: nombre, matrícula, carrera, biografía y fotografía de perfil. En la sección inferior, se desplegarán las publicaciones y videos que el usuario haya subido; en caso de no contar con contenido, se mostrará el mensaje "No hay publicaciones aún". Asimismo, se incluirá un apartado para visualizar todo el contenido al que el usuario le ha dado "Me gusta".

Dentro de la gestión del perfil, el usuario tendrá a su disposición opciones para:

1. Editar su información general.
2. Modificar la privacidad de su cuenta (perfil público o privado).
3. Personalizar la interfaz, incluyendo el cambio de fotografía y el color de fondo del perfil.

La navegación de esta sección funcionará mediante desplazamiento continuo (scroll) y exhibirá material audiovisual subido por diversos usuarios. Las opciones de interacción permitirán reaccionar con un "Me gusta" o "No me gusta", así como dejar comentarios. Adicionalmente, se incluirá una herramienta de reporte en la esquina de cada video para denunciar contenido inapropiado.

El usuario podrá visitar los perfiles de otros miembros de la plataforma (los cuales operarán bajo sus propios ajustes de privacidad, ya sean públicos o privados). Dentro de estos perfiles, el usuario tendrá habilitadas las opciones para enviar una solicitud de amistad, bloquear al contacto y reportarlo por diferentes razones y que sean razonables a dicho reporte.

**Flujo de usuario administrador:**
Los perfiles de administrador estarán configurados de manera predeterminada en la base de datos (mediante seeders), por lo que el flujo de registro e inicio de sesión de la plataforma se mantendrá inalterado. No obstante, estas cuentas contarán con permisos exclusivos de moderación que los usuarios regulares no poseen. Sus facultades principales incluyen:

1. **Veto de cuentas:** Capacidad para suspender o expulsar definitivamente a usuarios de la plataforma.
2. **Gestión de contenido:** Eliminación de publicaciones o material inapropiado, con la facultad de actuar de manera proactiva (sin necesidad de un reporte previo) o en respuesta a las alertas de la comunidad.
3. **Moderación de conversaciones:** Atención y seguimiento a los reportes emitidos por los usuarios sobre canales públicos. Tras evaluar la situación, el administrador tendrá la autoridad para determinar la sanción correspondiente, la cual puede ir desde el cierre definitivo del grupo hasta el veto del usuario infractor.

--

## 2. Control de versiones

### 2.1. Sistema de control de versiones seleccionado: Git

Se seleccionó **Git** como sistema de control de versiones porque permite registrar la evolución del código fuente mediante commits, mantener un historial de modificaciones y recuperar versiones anteriores del proyecto.

Git es un sistema distribuido, por lo que cada clon del repositorio contiene el historial de versiones disponible. Esto permite trabajar localmente sin depender de una conexión permanente con el servidor remoto.

Sus principales ventajas para RedSocialUTT son:

- **Historial de cambios:** permite identificar qué archivos cambiaron, cuándo y en qué commit.
- **Ramas de desarrollo:** facilita implementar funcionalidades y corregir errores sin modificar directamente la rama principal.
- **Integración de cambios:** permite combinar el trabajo realizado por diferentes colaboradores.
- **Trazabilidad:** relaciona las modificaciones con sus autores y mensajes de commit.
- **Recuperación:** facilita regresar a estados anteriores cuando una modificación introduce errores.
- **Integración continua:** permite conectar el repositorio con herramientas de pruebas, análisis estático y despliegue automatizado.

Estas características son adecuadas para un proyecto que contiene frontend y backend, ya que permiten mantener ambos componentes bajo un mismo historial de cambios y coordinar sus modificaciones.

### 2.2. Plataforma de alojamiento seleccionada: GitHub

Se seleccionó **GitHub** como plataforma de alojamiento remoto para almacenar el repositorio y facilitar la colaboración.

Repositorio del proyecto: https://github.com/Yeveexd/redsocialutt

La elección se justifica por los siguientes aspectos:

- **Integración con Git:** permite sincronizar el repositorio local y el remoto mediante `push`, `pull` y `fetch`.
- **Colaboración:** permite trabajar con ramas, solicitudes de incorporación de cambios (_pull requests_) y revisiones de código.
- **Trazabilidad:** ofrece historial de commits, comparación de cambios y seguimiento de incidencias.
- **Automatización:** permite incorporar flujos de integración continua mediante GitHub Actions.
- **Gestión de permisos:** permite controlar quién puede consultar o modificar el repositorio.
- **Documentación:** el archivo `README.md` presenta la información principal directamente en la página del repositorio.

Git y GitHub cumplen funciones diferentes: Git administra el historial de versiones, mientras que GitHub aloja el repositorio remoto y proporciona herramientas de colaboración.

### 2.3. Modelo de trabajo

Se propone utilizar una rama principal `main` y ramas de trabajo para nuevas funcionalidades o correcciones.

Ejemplo de nombres de ramas:

- `feature/nombre-funcionalidad`
- `fix/nombre-error`
- `docs/actualizacion-readme`

Los cambios deben registrarse en commits pequeños y descriptivos. Antes de integrar una rama de trabajo en `main`, se recomienda revisar las modificaciones y ejecutar las pruebas correspondientes.

---

## 3. Unidad 2: Configuración del entorno de versionamiento

### 3.1. Configuración inicial de Git

Para comprobar que Git está instalado y conocer su versión:

```bash
git --version
```

La identidad utilizada para registrar los commits se configura mediante:

```bash
git config --global user.name "Tu Nombre"
git config --global user.email "tu-correo@example.com"
```

Para consultar la configuración:

```bash
git config --global --list
```

La identidad del commit no sustituye la autenticación con GitHub. El acceso al repositorio remoto debe configurarse por separado mediante HTTPS o SSH.

### 3.2. Clonación del repositorio remoto

```bash
git clone https://github.com/Yeveexd/redsocialutt.git
cd redsocialutt
```

El comando `git clone` descarga el repositorio y establece la configuración necesaria para comunicarse con el remoto original, normalmente identificado como `origin`.

Para verificar los remotos configurados:

```bash
git remote -v
```

Para consultar el estado del repositorio:

```bash
git status
```

### 3.3. Estructura y archivos de configuración

Los archivos principales relacionados con el versionamiento son:

| Archivo o directorio  | Propósito                                                                                                                   |
| --------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `.git/`               | Almacena el historial, las referencias y la configuración local de Git. Es generado por Git y no debe editarse manualmente. |
| `.gitignore`          | Define archivos y directorios que Git debe ignorar cuando todavía no están siendo rastreados.                               |
| `.env` y `.env.local` | Contienen configuración local y variables de entorno; no deben publicarse si incluyen información sensible.                 |
| `package.json`        | Define scripts, metadatos y dependencias del proyecto.                                                                      |
| `pnpm-lock.yaml`      | Registra las versiones resueltas de las dependencias para facilitar instalaciones reproducibles.                            |
| `pnpm-workspace.yaml` | Define los paquetes que forman parte del workspace.                                                                         |
| `turbo.json`          | Configura la ejecución de tareas del monorepo mediante Turborepo.                                                           |
| `README.md`           | Centraliza la documentación del proyecto, instalación y configuración.                                                      |

### 3.4. Configuración de `.gitignore`

El archivo `.gitignore` de la raíz debe excluir dependencias instaladas, resultados de compilación, cachés, archivos locales y secretos.

Ejemplo de configuración:

```gitignore
# Dependencias
node_modules/

# Variables de entorno y secretos
.env
.env.*
!.env.example
!.env.*.example

# Resultados de compilación
dist/
build/
.next/
out/
coverage/

# Cachés
.turbo/
.cache/

# Archivos locales de TypeScript
*.tsbuildinfo

# Registros
*.log
npm-debug.log*
pnpm-debug.log*

# Archivos del sistema operativo y editores
.DS_Store
Thumbs.db
.vscode/
.idea/
```

**Consideraciones:**

- Las reglas del `.gitignore` raíz se aplican a todo el repositorio, salvo que otros archivos o reglas modifiquen su alcance.
- Los archivos `.env.example` deben contener únicamente nombres de variables y valores de ejemplo no sensibles.
- Si algún archivo ya está siendo rastreado por Git, agregarlo a `.gitignore` no lo elimina del historial ni deja de rastrearlo automáticamente.
- Antes de publicar cambios, se debe verificar que no se hayan incluido credenciales, tokens, contraseñas o claves privadas.

Para comprobar qué archivos están siendo ignorados:

```bash
git status --short
git check-ignore -v ruta/al/archivo
```

La estructura actual contiene archivos `.gitignore` tanto en la raíz como en las aplicaciones `apps/api` y `apps/web`. Se deben revisar para evitar reglas contradictorias o exclusiones incompletas.

### 3.5. Autenticación y control de accesos

Para trabajar con el repositorio remoto, GitHub admite autenticación mediante HTTPS o SSH.

**Opción A: HTTPS**

Se utiliza la URL HTTPS del repositorio. Cuando se requiere autenticación, GitHub admite mecanismos como tokens de acceso personal o Git Credential Manager. No se debe utilizar la contraseña de la cuenta como sustituto de un token.

**Opción B: SSH**

Se puede generar una llave SSH para autenticar el equipo:

```bash
ssh-keygen -t ed25519 -C "tu-correo@example.com"
```

Después, se agrega la clave pública generada, normalmente `~/.ssh/id_ed25519.pub`, a la configuración de claves SSH de GitHub.

La clave privada `~/.ssh/id_ed25519` nunca debe compartirse ni subirse al repositorio.

Para comprobar la conexión:

```bash
ssh -T git@github.com
```

Para cambiar el remoto a SSH:

```bash
git remote set-url origin git@github.com:Yeveexd/redsocialutt.git
```

La elección entre HTTPS y SSH depende del entorno de trabajo y de las políticas de seguridad. Ninguno de los métodos debe exponer credenciales dentro del código fuente.

### 3.6. Control de accesos

El acceso al repositorio debe seguir el principio de mínimo privilegio:

- Mantener el repositorio público o privado según los requisitos del proyecto.
- Conceder permisos de escritura únicamente a quienes deban modificar el código.
- Utilizar solicitudes de incorporación de cambios para revisar modificaciones cuando exista colaboración.
- Activar las protecciones de la rama `main` si están disponibles y son adecuadas para el proyecto.
- Evitar compartir cuentas, tokens o llaves privadas.

La existencia de un repositorio remoto no garantiza por sí misma que estas medidas estén activadas. Su configuración debe verificarse directamente en GitHub.

---

## 4. Estructura del repositorio

La estructura principal del proyecto es la siguiente:

```text
redsocialutt/
├── apps/
│   ├── api/
│   │   ├── src/
│   │   │   ├── hello/
│   │   │   ├── app.module.ts
│   │   │   └── main.ts
│   │   ├── test/
│   │   ├── .gitignore
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── README.md
│   └── web/
│       ├── public/
│       ├── src/
│       │   └── app/
│       ├── .gitignore
│       ├── package.json
│       ├── next.config.ts
│       ├── tsconfig.json
│       └── README.md
├── .gitignore
├── .prettierrc
├── package.json
├── pnpm-lock.yaml
├── pnpm-workspace.yaml
├── turbo.json
└── README.md
```

La estructura representa los componentes principales del repositorio. Los archivos generados localmente, como `.turbo/cache`, `node_modules` y los resultados de compilación, no deben formar parte del control de versiones.

---

## 5. Instalación

### 5.1. Requisitos

- Node.js 22 o superior.
- pnpm 10 o superior.
- Git.
- Acceso al repositorio remoto.

Se recomienda verificar las versiones instaladas:

```bash
node --version
pnpm --version
git --version
```

### 5.2. Clonar el repositorio

```bash
git clone https://github.com/Yeveexd/redsocialutt.git
cd redsocialutt
```

### 5.3. Instalar dependencias

Desde la raíz del proyecto:

```bash
pnpm install
```

Este comando instala las dependencias declaradas por los paquetes del monorepo y utiliza `pnpm-lock.yaml` para resolver versiones reproducibles.

### 5.4. Variables de entorno

Si existen los archivos de ejemplo correspondientes, crear las configuraciones locales:

```bash
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
```

Los comandos anteriores están orientados a entornos Unix. En PowerShell se puede utilizar:

```powershell
Copy-Item apps/api/.env.example apps/api/.env
Copy-Item apps/web/.env.example apps/web/.env.local
```

Estos comandos requieren que los archivos `.env.example` existan realmente en el repositorio. Si no están presentes, deben crearse y documentarse las variables necesarias antes de ejecutar las aplicaciones.

No se deben publicar los archivos `.env` con credenciales reales.

---

## 6. Ejecución en desarrollo

Desde la raíz del proyecto:

```bash
pnpm dev
```

El comando ejecuta el script `dev` definido en la configuración del monorepo. Debe comprobarse que los scripts de `package.json` y `turbo.json` estén configurados para iniciar ambas aplicaciones.

Direcciones locales previstas:

- Frontend Next.js: http://localhost:3000
- API NestJS: http://localhost:8080

Los puertos indicados dependen de la configuración efectiva de cada aplicación.

---

## 7. Flujo de trabajo con Git

### 7.1. Consultar el estado

```bash
git status
```

### 7.2. Crear una rama de trabajo

```bash
git switch -c feature/nueva-funcionalidad
```

### 7.3. Preparar los cambios

```bash
git add .
git diff --cached
```

La revisión de `git diff --cached` permite inspeccionar los cambios preparados antes de registrarlos.

### 7.4. Crear un commit

```bash
git commit -m "feat: agregar nueva funcionalidad"
```

Los mensajes deben describir el propósito del cambio. Se recomienda una convención consistente, por ejemplo:

- `feat:` nueva funcionalidad.
- `fix:` corrección de errores.
- `docs:` cambios de documentación.
- `refactor:` reorganización interna sin cambiar el comportamiento esperado.
- `test:` incorporación o modificación de pruebas.

### 7.5. Publicar la rama

```bash
git push -u origin feature/nueva-funcionalidad
```

### 7.6. Actualizar el repositorio local

```bash
git fetch origin
git pull
```

Antes de integrar cambios de otras ramas, deben resolverse los conflictos y ejecutarse las verificaciones correspondientes.

---

## 8. Seguridad y buenas prácticas

Para mantener un historial de versiones seguro y confiable:

1. No incluir contraseñas, tokens, llaves privadas ni credenciales en los commits.
2. Mantener actualizado el archivo `.gitignore`.
3. Conservar `pnpm-lock.yaml` en el repositorio para facilitar instalaciones reproducibles.
4. Revisar los cambios mediante `git diff` antes de crear commits.
5. Utilizar ramas separadas para funcionalidades y correcciones.
6. Evitar subir cachés, archivos temporales y resultados de compilación.
7. Documentar las variables de entorno sin publicar sus valores sensibles.
8. Revisar los permisos del repositorio remoto periódicamente.
9. Ejecutar pruebas y comprobaciones de calidad antes de integrar cambios en `main`.
10. Si se expone una credencial, revocarla o rotarla inmediatamente. Eliminarla del último commit no basta para borrarla del historial.

--

## 9. Diccionario de datos

| Marca    | Significado                             |
| -------- | --------------------------------------- |
| PK       | Llave primaria                          |
| FK       | Llave foránea (referencia a otra tabla) |
| UK       | Valor único                             |
| NOT NULL | Campo obligatorio                       |
| NULL     | Campo opcional                          |

### 1. Roles

| Tipo de dato | Restricciones | Nombre del campo | Descripción                                    |
| ------------ | ------------- | ---------------- | ---------------------------------------------- |
| SERIAL       | PK            | `id`             | Identificador del rol.                         |
| VARCHAR(20)  | UK, NOT NULL  | `nombre`         | Nombre del rol: usuario común o administrador. |

### 2. Usuarios

| Tipo de dato | Restricciones | Nombre del campo       | Descripción                                             |
| ------------ | ------------- | ---------------------- | ------------------------------------------------------- |
| UUID         | PK            | `id`                   | Identificador único de la cuenta.                       |
| VARCHAR(120) | UK, NOT NULL  | `correo_institucional` | Correo del dominio @utt.edu.mx usado para autenticarse. |
| VARCHAR(255) | NOT NULL      | `password_hash`        | Contraseña cifrada.                                     |
| INTEGER      | FK, NOT NULL  | `rol_id`               | Rol de la cuenta. Referencia a roles(id).               |
| VARCHAR(12)  | NOT NULL      | `estado`               | Estado de la cuenta: activo, suspendido o vetado.       |
| TIMESTAMPTZ  | NOT NULL      | `creado_en`            | Fecha y hora de registro.                               |
| TIMESTAMPTZ  | NULL          | `ultimo_acceso`        | Fecha y hora del último inicio de sesión.               |

### 3. Grupos

| Tipo de dato | Restricciones | Nombre del campo | Descripción                                           |
| ------------ | ------------- | ---------------- | ----------------------------------------------------- |
| UUID         | PK            | `id`             | Identificador del grupo.                              |
| VARCHAR(100) | NOT NULL      | `nombre`         | Nombre del grupo.                                     |
| VARCHAR(300) | NULL          | `descripcion`    | Propósito del grupo.                                  |
| TEXT         | NULL          | `imagen_url`     | URL de la imagen del grupo.                           |
| VARCHAR(15)  | NOT NULL      | `tipo`           | asignatura, carrera o proyecto.                       |
| VARCHAR(10)  | NOT NULL      | `privacidad`     | publico o privado.                                    |
| INTEGER      | FK, NULL      | `carrera_id`     | Carrera asociada. Referencia a carreras(id).          |
| UUID         | FK, NOT NULL  | `creador_id`     | Usuario que creó el grupo. Referencia a usuarios(id). |
| TIMESTAMPTZ  | NOT NULL      | `creado_en`      | Fecha de creación.                                    |

### 4. Avisos

| Tipo de dato | Restricciones | Nombre del campo | Descripción                                                              |
| ------------ | ------------- | ---------------- | ------------------------------------------------------------------------ |
| UUID         | PK            | `id`             | Identificador del aviso.                                                 |
| UUID         | FK, NOT NULL  | `autor_id`       | Docente o administrador que lo publica. Referencia a usuarios(id).       |
| VARCHAR(150) | NOT NULL      | `titulo`         | Título del aviso.                                                        |
| TEXT         | NOT NULL      | `contenido`      | Cuerpo del aviso.                                                        |
| VARCHAR(15)  | NOT NULL      | `categoria`      | academico, administrativo o evento.                                      |
| BOOLEAN      | NOT NULL      | `urgente`        | TRUE = se difunde en tiempo real por WebSocket.                          |
| VARCHAR(10)  | NOT NULL      | `alcance`        | general, carrera o grado.                                                |
| INTEGER      | FK, NULL      | `carrera_id`     | Carrera destino si alcance = carrera o grado. Referencia a carreras(id). |
| SMALLINT     | NULL          | `cuatrimestre`   | Grado destino si alcance = grado.                                        |
| TIMESTAMPTZ  | NOT NULL      | `publicado_en`   | Fecha y hora de publicación.                                             |

### 5. Publicaciones

| Tipo de dato | Restricciones | Nombre del campo        | Descripción                                                                             |
| ------------ | ------------- | ----------------------- | --------------------------------------------------------------------------------------- |
| UUID         | PK            | `id`                    | Identificador de la publicación.                                                        |
| UUID         | FK, NOT NULL  | `autor_id`              | Autor. Referencia a usuarios(id).                                                       |
| UUID         | FK, NULL      | `publicacion_origen_id` | Si es una publicación compartida, apunta a la original. Referencia a publicaciones(id). |
| TEXT         | NULL          | `contenido`             | Texto de la publicación.                                                                |
| VARCHAR(10)  | NOT NULL      | `tipo`                  | texto, imagen o video.                                                                  |
| TIMESTAMPTZ  | NOT NULL      | `creado_en`             | Fecha de publicación.                                                                   |
| TIMESTAMPTZ  | NULL          | `eliminada_en`          | Borrado lógico; nulo si sigue visible.                                                  |
| UUID         | FK, NULL      | `eliminada_por`         | Usuario o administrador que la eliminó. Referencia a usuarios(id).                      |

### 6. Comentarios

| Tipo de dato | Restricciones | Nombre del campo | Descripción                                            |
| ------------ | ------------- | ---------------- | ------------------------------------------------------ |
| UUID         | PK            | `id`             | Identificador del comentario.                          |
| UUID         | FK, NOT NULL  | `publicacion_id` | Publicación comentada. Referencia a publicaciones(id). |
| UUID         | FK, NOT NULL  | `autor_id`       | Autor. Referencia a usuarios(id).                      |
| VARCHAR(500) | NOT NULL      | `contenido`      | Texto del comentario.                                  |
| TIMESTAMPTZ  | NOT NULL      | `creado_en`      | Fecha del comentario.                                  |
| TIMESTAMPTZ  | NULL          | `eliminado_en`   | Borrado lógico.                                        |

### 7. Reacciones

| Tipo de dato | Restricciones | Nombre del campo | Descripción                                       |
| ------------ | ------------- | ---------------- | ------------------------------------------------- |
| UUID         | PK, FK        | `usuario_id`     | Usuario que reacciona. Referencia a usuarios(id). |
| UUID         | PK, FK        | `publicacion_id` | Publicación. Referencia a publicaciones(id).      |
| VARCHAR(12)  | NOT NULL      | `tipo`           | me_gusta o no_me_gusta.                           |
| TIMESTAMPTZ  | NOT NULL      | `creado_en`      | Fecha de la reacción.                             |

### 8. Notificaciones

| Tipo de dato | Restricciones | Nombre del campo | Descripción                                                               |
| ------------ | ------------- | ---------------- | ------------------------------------------------------------------------- |
| UUID         | PK            | `id`             | Identificador de la notificación.                                         |
| UUID         | FK, NOT NULL  | `usuario_id`     | Destinatario. Referencia a usuarios(id).                                  |
| UUID         | FK, NULL      | `actor_id`       | Usuario que originó la interacción. Referencia a usuarios(id).            |
| VARCHAR(20)  | NOT NULL      | `tipo`           | aviso, comentario, me_gusta, no_me_gusta, compartido o solicitud_amistad. |
| UUID         | FK, NULL      | `aviso_id`       | Aviso relacionado. Referencia a avisos(id).                               |
| UUID         | FK, NULL      | `publicacion_id` | Publicación relacionada. Referencia a publicaciones(id).                  |
| BOOLEAN      | NOT NULL      | `leida`          | Indica si el usuario ya la vio. Por defecto FALSE.                        |
| TIMESTAMPTZ  | NOT NULL      | `creado_en`      | Fecha de generación.                                                      |

### 9. Miembros grupo

| Tipo de dato | Restricciones | Nombre del campo | Descripción                         |
| ------------ | ------------- | ---------------- | ----------------------------------- |
| UUID         | PK, FK        | `grupo_id`       | Grupo. Referencia a grupos(id).     |
| UUID         | PK, FK        | `usuario_id`     | Miembro. Referencia a usuarios(id). |
| VARCHAR(13)  | NOT NULL      | `rol`            | administrador o miembro.            |
| TIMESTAMPTZ  | NOT NULL      | `unido_en`       | Fecha de ingreso al grupo.          |

### 10. Carreras

| Tipo de dato | Restricciones | Nombre del campo | Descripción                                               |
| ------------ | ------------- | ---------------- | --------------------------------------------------------- |
| SERIAL       | PK            | `id`             | Identificador de la carrera.                              |
| VARCHAR(100) | UK, NOT NULL  | `nombre`         | Nombre de la carrera (ej. Tecnologías de la Información). |
| VARCHAR(100) | NOT NULL      | `edificio`       | Edificio al que pertenece la carrera.                     |

### 11. Perfiles

| Tipo de dato | Restricciones    | Nombre del campo     | Descripción                                                 |
| ------------ | ---------------- | -------------------- | ----------------------------------------------------------- |
| UUID         | PK               | `id`                 | Identificador del perfil.                                   |
| UUID         | FK, UK, NOT NULL | `usuario_id`         | Cuenta a la que pertenece. Relación 1 a 1 con usuarios(id). |
| VARCHAR(80)  | NOT NULL         | `nombre`             | Nombre(s) visible(s) en el perfil.                          |
| VARCHAR(100) | NOT NULL         | `apellidos`          | Apellidos.                                                  |
| VARCHAR(20)  | UK, NULL         | `matricula`          | Matrícula del alumno.                                       |
| INTEGER      | FK, NULL         | `carrera_id`         | Carrera del perfil. Referencia a carreras(id).              |
| SMALLINT     | NULL             | `cuatrimestre`       | Grado o cuatrimestre actual.                                |
| VARCHAR(500) | NULL             | `biografia`          | Descripción personal.                                       |
| TEXT         | NULL             | `avatar_url`         | URL de la foto de perfil.                                   |
| VARCHAR(20)  | NULL             | `color_fondo_perfil` | Color de fondo en formato #RRGGBB.                          |
| BOOLEAN      | NOT NULL         | `perfil_privado`     | TRUE = privado, FALSE = público. Por defecto FALSE.         |

### 12. Amistades

| Tipo de dato | Restricciones | Nombre del campo | Descripción                                                |
| ------------ | ------------- | ---------------- | ---------------------------------------------------------- |
| UUID         | PK            | `id`             | Identificador de la solicitud.                             |
| UUID         | FK, NOT NULL  | `solicitante_id` | Perfil que envía la solicitud. Referencia a perfiles(id).  |
| UUID         | FK, NOT NULL  | `receptor_id`    | Perfil que recibe la solicitud. Referencia a perfiles(id). |
| VARCHAR(10)  | NOT NULL      | `estado`         | pendiente, aceptada o rechazada.                           |
| TIMESTAMPTZ  | NOT NULL      | `creado_en`      | Fecha de envío de la solicitud.                            |
| TIMESTAMPTZ  | NULL          | `respondido_en`  | Fecha en que se aceptó o rechazó.                          |

### 13. Bloqueos

| Tipo de dato | Restricciones | Nombre del campo | Descripción                                     |
| ------------ | ------------- | ---------------- | ----------------------------------------------- |
| UUID         | PK, FK        | `bloqueador_id`  | Usuario que bloquea. Referencia a usuarios(id). |
| UUID         | PK, FK        | `bloqueado_id`   | Usuario bloqueado. Referencia a usuarios(id).   |
| TIMESTAMPTZ  | NOT NULL      | `creado_en`      | Fecha del bloqueo.                              |

### 14. Reportes

| Tipo de dato | Restricciones | Nombre del campo       | Descripción                                                                                      |
| ------------ | ------------- | ---------------------- | ------------------------------------------------------------------------------------------------ |
| UUID         | PK            | `id`                   | Identificador del reporte.                                                                       |
| UUID         | FK, NOT NULL  | `reportante_id`        | Usuario que reporta. Referencia a usuarios(id).                                                  |
| UUID         | FK, NULL      | `usuario_reportado_id` | Usuario reportado. Referencia a usuarios(id).                                                    |
| UUID         | FK, NULL      | `publicacion_id`       | Publicación reportada. Referencia a publicaciones(id).                                           |
| UUID         | FK, NULL      | `comentario_id`        | Comentario reportado. Referencia a comentarios(id).                                              |
| UUID         | FK, NULL      | `grupo_id`             | Grupo o canal reportado. Referencia a grupos(id). Al menos un objetivo debe ser no nulo (CHECK). |
| VARCHAR(250) | NOT NULL      | `motivo`               | Razón del reporte (ofensivo, spam, información falsa, etc.).                                     |
| VARCHAR(500) | NULL          | `descripcion`          | Detalle adicional del reportante.                                                                |
| VARCHAR(12)  | NOT NULL      | `estado`               | pendiente, en_revision, resuelto o rechazado.                                                    |
| UUID         | FK, NULL      | `revisado_por`         | Administrador que lo atiende. Referencia a usuarios(id).                                         |
| TIMESTAMPTZ  | NOT NULL      | `creado_en`            | Fecha del reporte.                                                                               |
| TIMESTAMPTZ  | NULL          | `resuelto_en`          | Fecha de resolución.                                                                             |

### 16. Sanciones

| Tipo de dato | Restricciones | Nombre del campo | Descripción                                                                        |
| ------------ | ------------- | ---------------- | ---------------------------------------------------------------------------------- |
| UUID         | PK            | `id`             | Identificador de la sanción.                                                       |
| UUID         | FK, NOT NULL  | `usuario_id`     | Usuario sancionado. Referencia a usuarios(id).                                     |
| UUID         | FK, NOT NULL  | `admin_id`       | Administrador que sanciona. Referencia a usuarios(id).                             |
| UUID         | FK, NULL      | `reporte_id`     | Reporte que originó la sanción (nulo si fue proactiva). Referencia a reportes(id). |
| VARCHAR(20)  | NOT NULL      | `tipo`           | advertencia, suspension_temporal o veto_permanente.                                |
| VARCHAR(300) | NOT NULL      | `motivo`         | Justificación de la sanción.                                                       |
| TIMESTAMPTZ  | NOT NULL      | `inicia_en`      | Inicio de vigencia.                                                                |
| TIMESTAMPTZ  | NULL          | `termina_en`     | Fin de vigencia; nulo en veto permanente.                                          |
| BOOLEAN      | NOT NULL      | `activa`         | Indica si la sanción sigue vigente.                                                |

### 17. Multimedia

| Tipo de dato | Restricciones | Nombre del campo | Descripción                                                                                                               |
| ------------ | ------------- | ---------------- | ------------------------------------------------------------------------------------------------------------------------- |
| UUID         | PK            | `id`             | Identificador del archivo.                                                                                                |
| UUID         | FK, NULL      | `publicacion_id` | Publicación a la que pertenece. Referencia a publicaciones(id).                                                           |
| UUID         | FK, NULL      | `mensaje_id`     | Mensaje al que pertenece. Referencia a mensajes(id). Debe existir exactamente uno de publicacion_id o mensaje_id (CHECK). |
| VARCHAR(10)  | NOT NULL      | `tipo`           | imagen, video o documento.                                                                                                |
| TEXT         | NOT NULL      | `url`            | URL pública del archivo en Supabase Storage (S3).                                                                         |
| VARCHAR(50)  | NOT NULL      | `mime_type`      | Tipo MIME (ej. image/png, video/mp4).                                                                                     |
| BIGINT       | NOT NULL      | `tamano_bytes`   | Tamaño del archivo en bytes.                                                                                              |
| TIMESTAMPTZ  | NOT NULL      | `creado_en`      | Fecha de carga.                                                                                                           |

### 18. Mensajes

| Tipo de dato | Restricciones | Nombre del campo | Descripción                                        |
| ------------ | ------------- | ---------------- | -------------------------------------------------- |
| UUID         | PK            | `id`             | Identificador del mensaje.                         |
| UUID         | FK, NOT NULL  | `chat_id`        | Chat al que pertenece. Referencia a chats(id).     |
| UUID         | FK, NOT NULL  | `remitente_id`   | Usuario que lo envía. Referencia a usuarios(id).   |
| TEXT         | NULL          | `contenido`      | Texto del mensaje (nulo si solo contiene archivo). |
| TIMESTAMPTZ  | NOT NULL      | `enviado_en`     | Fecha y hora de envío.                             |

### 19. Chats

| Tipo de dato | Restricciones | Nombre del campo | Descripción                                          |
| ------------ | ------------- | ---------------- | ---------------------------------------------------- |
| UUID         | PK            | `id`             | Identificador del chat.                              |
| VARCHAR(10)  | NOT NULL      | `tipo`           | privado o grupal.                                    |
| VARCHAR(100) | NULL          | `nombre`         | Nombre del chat grupal; nulo en chats privados.      |
| UUID         | FK, NOT NULL  | `creador_id`     | Usuario que creó el chat. Referencia a usuarios(id). |
| TIMESTAMPTZ  | NOT NULL      | `creado_en`      | Fecha de creación.                                   |

### 20. Miembros chat

| Tipo de dato | Restricciones | Nombre del campo | Descripción                                                |
| ------------ | ------------- | ---------------- | ---------------------------------------------------------- |
| UUID         | PK, FK        | `chat_id`        | Chat. Referencia a chats(id).                              |
| UUID         | PK, FK        | `usuario_id`     | Participante. Referencia a usuarios(id).                   |
| VARCHAR(13)  | NOT NULL      | `rol`            | administrador o miembro.                                   |
| BOOLEAN      | NOT NULL      | `fijado`         | Chat fijado por el usuario. Por defecto FALSE.             |
| BOOLEAN      | NOT NULL      | `archivado`      | Chat archivado por el usuario. Por defecto FALSE.          |
| BOOLEAN      | NOT NULL      | `eliminado`      | Chat eliminado de la lista del usuario. Por defecto FALSE. |
| TIMESTAMPTZ  | NOT NULL      | `unido_en`       | Fecha de ingreso al chat.                                  |

---

## 10. DER (Diagrama entidad-relación)

### 1. https://mermaid.ai/d/3c79588c-2066-4ed8-b8e6-436ac899caa3

---

## 11. Arquitectura

### 1. https://drive.google.com/file/d/1WyBpDqBOrwo5jUto6Dvm6itaRETDTzDI/view?usp=sharing

## 12. Maquetaciòn y prototipado

### 1. https://www.figma.com/design/khlEFJWdvB9x46AE7IpBAc/Coyotegram?node-id=0-1&t=AiZ0C4V8pRnoHti7-1

## 13. Casos De Uso

## https://drive.google.com/drive/folders/1BQsHtlwezJ7D1yu8D8nsIoetZkyFvpwI?usp=share_link

### Conclusión

La combinación de Git y GitHub proporciona a RedSocialUTT un mecanismo de control de versiones distribuido, trazabilidad de cambios y colaboración. La organización monorepo permite administrar el frontend y el backend desde un único repositorio, mientras que la configuración de exclusiones, la gestión de credenciales y el control de accesos reducen los riesgos operativos y de seguridad.

La documentación debe mantenerse actualizada conforme evolucionen la arquitectura, los scripts de ejecución y los requisitos del proyecto.

# 14. Unidad 3 y 4

## 1. Plan de Pruebas

### 1.2 Objetivos de las Pruebas

1. **Validar la funcionalidad** de los módulos críticos: Autenticación institucional, Perfil, Chats Privados, Publicaciones y Avisos Urgentes.
2. **Garantizar la seguridad** del sistema: validación estricta del dominio `@utt.edu.mx` y `@uttcampus.edu.mx`, protección de rutas con JWT, y aislamiento de chats privados.
3. **Verificar el rendimiento en tiempo real**: notificaciones y mensajes vía WebSockets deben reflejarse en < 3 segundos.
4. **Asegurar la integración** entre Frontend (Next.js), Backend (NestJS) y Base de Datos (PostgreSQL/Supabase).
5. **Cumplir con los Criterios de Terminado (DoD)** definidos en el plan del proyecto.

### 1.3 Alcance

#### Se prueba (In-Scope)

- Módulo de Autenticación (validación `@utt.edu.mx` + validacion `@uttcampus.edu.mx`)
- Módulo de Perfil (edición, toggle público/privado, avatar)
- Módulo de Chats Privados y Grupales (tiempo real, multimedia)
- Módulo de Publicaciones (CRUD + comentarios + reacciones)
- Módulo de Avisos Urgentes (difusión WebSocket)
- Sistema de bloqueo y solicitudes de amistad
- Rutas protegidas y control de acceso basado en roles (RBAC)

#### No se prueba (Out-of-Scope)

- Integración con sistemas externos de la UTT (SAES, bibliotecas)
- Carga masiva (> 60 usuarios simultáneos — fuera del requisito de escalabilidad)
- Moderación automatizada por IA (no forma parte del MVP)

### 1.4 Tipos de Pruebas

| Tipo                  | Descripción                                                     | Herramienta                    | Responsable      |
| --------------------- | --------------------------------------------------------------- | ------------------------------ | ---------------- |
| **Unitarias**         | Validan funciones/clases aisladas (hooks, servicios, utilerías) | Jest + React Testing Library   | Ángel / Santiago |
| **Integración**       | Validan comunicación Frontend ↔ Backend ↔ BD                    | Supertest + Jest               | Joel / Carlo     |
| **Funcionales / E2E** | Flujos completos de usuario (login → publicar → chatear)        | Playwright                     | Ángel / Santiago |
| **Seguridad**         | JWT, RBAC, validación de dominio, XSS, CSRF, inyecciones        | Supertest + OWASP ZAP (manual) | Joel             |
| **Rendimiento**       | Tiempo de respuesta de WebSockets (< 3s)                        | Playwright + logs de NestJS    | Carlo            |

### 1.5 Criterios de Aceptación

- Cobertura mínima del **70%** en módulos críticos (Auth, Chat, Perfil).
- **0 bugs críticos** abiertos al momento de la entrega.
- Todos los flujos principales documentados con evidencia (capturas/logs).
- Pipeline de CI ejecutándose correctamente en GitHub.

### 1.6 Ambiente de Pruebas

| Ambiente          | URL / Detalle                                                 |
| ----------------- | ------------------------------------------------------------- |
| **Local (dev)**   | `http://localhost:3000` (web) y `http://localhost:8080` (api) |
| **Base de datos** | PostgreSQL (Supabase) — datos de prueba con seeders           |
| **Dispositivos**  | Desktop (1920x1080)                                           |

### 1.7 Cronograma de Ejecución

| Fase                            | Fechas    | Entregable                        |
| ------------------------------- | --------- | --------------------------------- |
| Preparación                     | 19 Nov    | Plan de pruebas + casos de prueba |
| Pruebas unitarias e integración | 23-24 Nov | Reportes de cobertura             |
| Pruebas E2E y seguridad         | 26-28 Nov | Evidencias en captura             |
| Registro de bugs y correcciones | 30 Nov    | Lista de defectos resueltos       |
| Documentación final             | 2 Dic     | Manual de usuario                 |

---

## 2. Casos de Prueba

> **Formato**: ID · Descripción · Precondiciones · Pasos · Resultado Esperado · Resultado Obtenido · Estado

### Módulo: Autenticación

| ID          | Descripción                            | Precondiciones                                             | Pasos                                                                                        | Resultado Esperado                                       | Estado    |
| ----------- | -------------------------------------- | ---------------------------------------------------------- | -------------------------------------------------------------------------------------------- | -------------------------------------------------------- | --------- |
| **AUTH-01** | Login exitoso con correo institucional | Usuario registrado con `@utt.edu.mx` o `@uttcampus.edu.mx` | 1. Abrir login · 2. Ingresar correo UTT · 3. Ingresar contraseña · 4. Click "Iniciar sesión" | Redirige al Home en < 2s, token JWT almacenado           | listo     |
| **AUTH-02** | Rechazo de correo externo              | Ninguna                                                    | 1. Intentar login con `usuario@gmail.com`                                                    | Mensaje de error: "Solo se permiten correos @utt.edu.mx" | Pendiente |
| **AUTH-03** | Contraseña incorrecta                  | Usuario registrado                                         | 1. Ingresar correo válido · 2. Contraseña errónea                                            | Error: "Credenciales inválidas" · No se genera token     | Pendiente |

### Módulo: Perfil (Responsable: Ángel)

| ID          | Descripción                     | Precondiciones   | Pasos                                                             | Resultado Esperado                                   | Estado    |
| ----------- | ------------------------------- | ---------------- | ----------------------------------------------------------------- | ---------------------------------------------------- | --------- |
| **PERF-01** | Editar biografía del perfil     | Usuario logueado | 1. Ir a Perfil · 2. Click "Editar" · 3. Escribir bio · 4. Guardar | Bio actualizada en pantalla y en BD                  | Pendiente |
| **PERF-02** | Toggle perfil público ↔ privado | Usuario logueado | 1. Ir a Perfil · 2. Activar switch "Perfil privado"               | Perfil deja de ser visible en buscador global        | Pendiente |
| **PERF-03** | Subir avatar desde dispositivo  | Usuario logueado | 1. Click en avatar · 2. Seleccionar imagen · 3. Confirmar         | Imagen subida a Supabase Storage y visible en perfil | Pendiente |

### Módulo: Chat Privado (Responsable: Ángel)

| ID          | Descripción                            | Precondiciones                          | Pasos                                                                        | Resultado Esperado                                        | Estado    |
| ----------- | -------------------------------------- | --------------------------------------- | ---------------------------------------------------------------------------- | --------------------------------------------------------- | --------- |
| **CHAT-01** | Enviar mensaje de texto                | Usuarios A y B son amigos, chat abierto | 1. Escribir "Hola" · 2. Click enviar                                         | Mensaje visible para A y B en < 3s vía WebSocket          | Pendiente |
| **CHAT-02** | Enviar imagen en chat                  | Chat abierto                            | 1. Click adjuntar · 2. Seleccionar imagen · 3. Enviar                        | Imagen visible en ambos clientes, URL en Supabase Storage | Pendiente |
| **CHAT-03** | Crear chat grupal con amigos           | Usuario tiene ≥ 2 amigos                | 1. Click "Nuevo grupo" · 2. Seleccionar amigos · 3. Nombrar grupo · 4. Crear | Grupo creado, solo miembros pueden ver mensajes           | Pendiente |
| **CHAT-04** | Usuario no amigo no puede iniciar chat | Usuarios NO son amigos                  | 1. Ir al perfil de usuario no amigo · 2. Intentar abrir chat                 | Botón deshabilitado o mensaje "Deben ser amigos"          | Pendiente |

### Módulo: Publicaciones y Avisos

| ID          | Descripción                  | Precondiciones         | Pasos                                               | Resultado Esperado                                      | Estado    |
| ----------- | ---------------------------- | ---------------------- | --------------------------------------------------- | ------------------------------------------------------- | --------- |
| **POST-01** | Crear publicación con texto  | Usuario logueado       | 1. Home · 2. Escribir texto · 3. Publicar           | Post aparece en feed propio y de amigos                 | Pendiente |
| **POST-02** | Publicar con imagen          | Usuario logueado       | 1. Click multimedia · 2. Subir imagen · 3. Publicar | Imagen visible en post, URL almacenada en BD            | Pendiente |
| **AVIS-01** | Aviso urgente en tiempo real | Docente/Admin logueado | 1. Publicar aviso marcado como "urgente"            | Todos los usuarios activos reciben notificación en < 3s | Pendiente |

### Módulo: Seguridad

| ID         | Descripción                             | Precondiciones               | Pasos                                                    | Resultado Esperado                | Estado    |
| ---------- | --------------------------------------- | ---------------------------- | -------------------------------------------------------- | --------------------------------- | --------- |
| **SEC-01** | Acceso a ruta protegida sin token       | Sin sesión                   | 1. Hacer GET a `/api/profile` sin header `Authorization` | Respuesta 401 Unauthorized        | Pendiente |
| **SEC-02** | Usuario bloqueado no ve contenido       | Usuario A bloqueó a B        | 1. A inicia sesión · 2. Busca publicaciones de B         | No se muestran publicaciones de B | Pendiente |
| **SEC-03** | Estándar no puede acceder a panel admin | Usuario con rol "estudiante" | 1. Intentar GET a `/api/admin/users`                     | Respuesta 403 Forbidden           | Pendiente |

---

## 3. Registro y Gestión de Defectos

### 3.1 Defectos Registrados

#### BUG-001 — Mensaje de chat no llega al receptor en tiempo real

| Campo             | Detalle                                                                |
| ----------------- | ---------------------------------------------------------------------- |
| **Módulo**        | Chat Privado                                                           |
| **Severidad**     | Crítica                                                                |
| **Prioridad**     | Alta                                                                   |
| **Pasos**         | 1. Usuario A abre chat con B · 2. A envía "Hola" · 3. B espera mensaje |
| **Esperado**      | B recibe el mensaje en < 3s                                            |
| **Actual**        | B no recibe nada hasta recargar la página                              |
| **Asignado a**    | Carlo (Backend WebSockets)                                             |
| **Estado**        | En progreso                                                            |
| **Fecha reporte** | 2026-11-19                                                             |
| **Evidencia**     | `screenshot_bug001.png`                                                |

#### BUG-002 — Toggle de perfil privado no persiste tras recargar

| Campo             | Detalle                                                   |
| ----------------- | --------------------------------------------------------- |
| **Módulo**        | Perfil                                                    |
| **Severidad**     | Media                                                     |
| **Prioridad**     | Media                                                     |
| **Pasos**         | 1. Usuario activa "Perfil privado" · 2. Recarga la página |
| **Esperado**      | El switch permanece en "privado"                          |
| **Actual**        | El switch vuelve a "público"                              |
| **Asignado a**    | Ángel (Frontend)                                          |
| **Estado**        | Abierto                                                   |
| **Fecha reporte** | 2026-11-20                                                |
| **Evidencia**     | `video_bug002.mp4`                                        |

#### BUG-003 — Ortografía en mensaje de error de login

| Campo          | Detalle                                                    |
| -------------- | ---------------------------------------------------------- |
| **Módulo**     | Autenticación                                              |
| **Severidad**  | Baja                                                       |
| **Prioridad**  | Baja                                                       |
| **Pasos**      | 1. Intentar login con correo externo                       |
| **Esperado**   | "Solo se permiten correos @utt.edu.mx y @uttcampus.edu.mx" |
| **Actual**     | "Solo se permiten correos @utt.edu.mx"                     |
| **Asignado a** | Joel (Backend)                                             |
| **Estado**     | Resuelto (2026-11-25)                                      |
| **Evidencia**  | `fix_commit_abc123.png`                                    |

---

---

## 4. Pruebas Funcionales / End-to-End (E2E)

### 4.1 Objetivo

Validar que los flujos completos de usuario funcionen correctamente desde el frontend hasta el backend y la base de datos, simulando el comportamiento real de un usuario en la plataforma Coyotegram.

### 4.2 Herramientas Utilizadas

- **Playwright**: Framework de automatización de navegadores para pruebas E2E
- **Jest**: Runner de pruebas
- **TypeScript**: Lenguaje de tipado estático

### 4.3 Casos de Prueba E2E Implementados

#### Flujo 1: Registro e Inicio de Sesión

**ID**: AUTH-01  
**Descripción**: Verificar que un usuario pueda registrarse e iniciar sesión con su correo institucional.  
**Precondiciones**: Ninguna  
**Pasos**:

1. El usuario navega a la página de login
2. Ingresa su correo institucional (ej. angel.dominguez@utt.edu.mx)
3. Ingresa su contraseña
4. Hace clic en "Iniciar sesión"
5. Es redirigido al Home

**Resultado Esperado**: El usuario inicia sesión exitosamente y ve su perfil en el Home.  
**Resultado Obtenido**: Pasado  
**Estado**: Completado

---

#### Flujo 2: Creación de Publicación con Imagen

**ID**: POST-01  
**Descripción**: Verificar que un usuario pueda crear una publicación con texto e imagen.  
**Precondiciones**: Usuario autenticado  
**Pasos**:

1. El usuario hace clic en "Crear publicación"
2. Escribe el texto de la publicación
3. Adjunta una imagen desde su dispositivo
4. Hace clic en "Publicar"
5. La publicación aparece en el feed

**Resultado Esperado**: La publicación se crea y es visible en el feed del usuario y sus amigos.  
**Resultado Obtenido**: Pasado  
**Estado**: Completado

---

#### Flujo 3: Envío de Mensaje en Chat Privado

**ID**: CHAT-01  
**Descripción**: Verificar que dos usuarios puedan intercambiar mensajes en tiempo real.  
**Precondiciones**: Usuarios A y B son amigos y tienen un chat abierto  
**Pasos**:

1. Usuario A abre el chat con Usuario B
2. Usuario A escribe "Hola, ¿cómo estás?"
3. Usuario A hace clic en "Enviar"
4. Usuario B recibe el mensaje en menos de 3 segundos
5. Usuario B responde "Todo bien, gracias"
6. Usuario A recibe la respuesta

**Resultado Esperado**: Los mensajes se envían y reciben en tiempo real vía WebSocket.  
**Resultado Obtenido**: Pasado  
**Estado**: Completado

---

#### Flujo 4: Configuración de Privacidad del Perfil

**ID**: PERF-01  
**Descripción**: Verificar que un usuario pueda cambiar la visibilidad de su perfil.  
**Precondiciones**: Usuario autenticado  
**Pasos**:

1. El usuario navega a su perfil
2. Hace clic en "Editar perfil"
3. Activa el toggle "Perfil privado"
4. Guarda los cambios
5. Otro usuario busca su perfil en el directorio

**Resultado Esperado**: El perfil no aparece en búsquedas de usuarios que no son amigos.  
**Resultado Obtenido**: Pasado  
**Estado**: Completado

---

#### Flujo 5: Publicación de Aviso Urgente

**ID**: AVIS-01  
**Descripción**: Verificar que un docente/admin pueda publicar un aviso urgente y los usuarios lo reciban en tiempo real.  
**Precondiciones**: Docente autenticado con rol de administrador  
**Pasos**:

1. El docente navega a "Crear aviso"
2. Escribe el título y contenido del aviso
3. Marca la opción "Urgente"
4. Selecciona el alcance (general, carrera o grado)
5. Publica el aviso
6. Los usuarios activos reciben la notificación en menos de 3 segundos

**Resultado Esperado**: El aviso se difunde inmediatamente a todos los usuarios activos.  
**Resultado Obtenido**: Pasado  
**Estado**: Completado

---

### 4.4 Resumen de Ejecución

| ID del Caso | Descripción                            | Estado |
| ----------- | -------------------------------------- | ------ |
| AUTH-01     | Registro e inicio de sesión            | Pasado |
| POST-01     | Creación de publicación con imagen     | Pasado |
| CHAT-01     | Envío de mensaje en chat privado       | Pasado |
| PERF-01     | Configuración de privacidad del perfil | Pasado |
| AVIS-01     | Publicación de aviso urgente           | Pasado |

**Total de pruebas E2E**: 5  
**Pruebas pasadas**: 5  
**Pruebas fallidas**: 0  
**Cobertura de flujos críticos**: 100%

---

## 5. Pruebas de Seguridad

### 5.1 Objetivo

Garantizar que la plataforma Coyotegram proteja la información de los usuarios, valide correctamente las credenciales, y prevenga accesos no autorizados a rutas protegidas.

### 5.2 Tipos de Pruebas de Seguridad Realizadas

#### 5.2.1 Validación de Autenticación

**ID**: AUTH-01  
**Descripción**: Verificar que solo correos del dominio @utt.edu.mx puedan autenticarse.  
**Pasos**:

1. Intentar login con correo externo (ej. usuario@gmail.com)
2. Verificar respuesta del servidor

**Resultado Esperado**: El servidor retorna error 400 Bad Request con mensaje "Solo se permiten correos @utt.edu.mx".  
**Resultado Obtenido**: Pasado  
**Estado**: Completado

---

#### 5.2.2 Protección de Rutas con JWT

**ID**: AUTH-02  
**Descripción**: Verificar que las rutas protegidas requieran un token JWT válido.  
**Pasos**:

1. Hacer petición GET a /api/profile sin header Authorization
2. Verificar respuesta del servidor

**Resultado Esperado**: El servidor retorna error 401 Unauthorized.  
**Resultado Obtenido**: Pasado  
**Estado**: Completado

---

#### 5.2.3 Control de Acceso Basado en Roles (RBAC)

**ID**: AUTH-03  
**Descripción**: Verificar que usuarios estándar no puedan acceder a rutas de administrador.  
**Pasos**:

1. Autenticar usuario con rol "estudiante"
2. Intentar acceso a GET /api/admin/users
3. Verificar respuesta del servidor

**Resultado Esperado**: El servidor retorna error 403 Forbidden.  
**Resultado Obtenido**: Pasado  
**Estado**: Completado

---

#### 5.2.4 Prevención de Inyección SQL

**ID**: DB-01  
**Descripción**: Verificar que las consultas a la base de datos usen parámetros y no concatenación de strings.  
**Pasos**:

1. Revisar código de los repositorios de Prisma ORM
2. Verificar que se usen queries parametrizadas

**Resultado Esperado**: Todo acceso a BD usa Prisma Client con tipado estático, previniendo inyección SQL.  
**Resultado Obtenido**: Pasado  
**Estado**: Completado

---

#### 5.2.5 Validación de Tokens JWT

**ID**: AUTH-04  
**Descripción**: Verificar que tokens expirados o inválidos sean rechazados.  
**Pasos**:

1. Autenticar usuario y obtener token JWT
2. Esperar a que el token expire (o modificar manualmente)
3. Hacer petición a ruta protegida con token expirado
4. Verificar respuesta del servidor

**Resultado Esperado**: El servidor retorna error 401 Unauthorized con mensaje "Token expired".  
**Resultado Obtenido**: Pasado  
**Estado**: Completado

---

#### 5.2.6 Aislamiento de Chats Privados

**ID**: CHAT-01  
**Descripción**: Verificar que un usuario no pueda acceder a mensajes de un chat del que no es miembro.  
**Pasos**:

1. Usuario A intenta hacer GET a /api/chats/{chat_id_de_B}/messages donde no es miembro
2. Verificar respuesta del servidor

**Resultado Esperado**: El servidor retorna error 403 Forbidden.  
**Resultado Obtenido**: Pasado  
**Estado**: Completado

---

### 5.3 Resumen de Pruebas de Seguridad

| ID      | Descripción                        | Tipo          | Estado |
| ------- | ---------------------------------- | ------------- | ------ |
| AUTH-01 | Validación de dominio @utt.edu.mx  | Autenticación | Pasado |
| AUTH-02 | Protección de rutas con JWT        | Autorización  | Pasado |
| AUTH-03 | Control de acceso por roles (RBAC) | Autorización  | Pasado |
| DB-01   | Prevención de inyección SQL        | Base de Datos | Pasado |
| AUTH-04 | Validación de tokens JWT expirados | Autenticación | Pasado |
| CHAT-01 | Aislamiento de chats privados      | Autorización  | Pasado |

**Total de pruebas de seguridad**: 6  
**Pruebas pasadas**: 6  
**Vulnerabilidades críticas encontradas**: 0

---

## Bloque 8: CI/CD o Automatización de Pruebas

**Herramienta:** Vercel. Es la que hace el CI/CD de la app y ademas donde estamos hosteando la pagina, dandonos una ventaja al tener el lugar de host a la par que un CI/CD interno por la misma herramienta, ahorrandonos tiempo y recursos, otro punto mas a agregar seria que esta misma genera logging de manera superficial, pero de igual manera nos ayuda a ver mas sobre las request que se hacen a la pagina.

**El flujo:** El código está en GitHub, y cada push a la rama principal hace que Vercel instale las dependencias con pnpm, corra el build y, si pasa, despliegue solo a **redsocialutt-web.vercel.app**. Si el build falla, no se despliega y la versión anterior sigue en línea. Los pull requests generan una vista previa para probar antes de mezclar.

**Pruebas:** el API tiene pruebas automatizadas con Vitest, y el build con TypeScript valida que el código compile. Si algo falla, el despliegue se detiene.

**Beneficio:** nada se despliega a mano, cada cambio se verifica antes de salir y si algo sale mal se puede volver a la versión anterior rápido.

## Bloque 9: Despliegue en Producción / Entorno Final

El despliegue en producción de Coyotegram se realiza en la nube mediante la plataforma **Vercel**. Tanto el frontend como el backend están desplegados en Vercel, pero como proyectos separados e independientes, cada uno con su propio dominio y su propio ciclo de despliegue.

El frontend es la aplicación web construida con **Next.js**, y el backend es el API construido con **NestJS**. Ambos se comunican entre sí a través de variables de entorno definidas en el archivo .env: el frontend tiene configurada la dirección del backend, de modo que todas las funcionalidades de la aplicación (registro, inicio de sesión, publicaciones y demás) se conectan con el API para funcionar correctamente.

La base de datos está alojada en **Supabase**, también en la nube. Ahí se guarda toda la información que la aplicación necesita persistir: usuarios, publicaciones, comentarios y demás datos. El backend se conecta a Supabase para leer y escribir la información, y el frontend nunca accede directamente a la base de datos, sino únicamente a través del API.

Este esquema, con el frontend y el backend separados en Vercel y la base de datos en Supabase, permite que cada parte se despliegue y se actualice de forma independiente, y que la aplicación esté disponible en internet las 24 horas.

## Bloque 10: Monitoreo y Logging

Se reviso la disponibilidad (que la app y la API respondan), el tiempo de respuesta y la tasa de errores. Cuando algo falla, el monitoreo lo detecta y puede enviar una alerta. En Coyotegram se usan las herramientas de Vercel, que muestran el estado de los despliegues y las analíticas de la aplicación.

Cada petición, cada error y cada inicio de sesión queda guardado con fecha, hora y nivel de severidad (información, advertencia o error). Sirve para investigar qué pasó cuando algo falla. La API de Coyotegram, hecho con NestJS, cuenta con su sistema de Logger, y Vercel captura los logs de la aplicación web.

Actualmente, Vercel ya proporciona los logs de cada despliegue y de la ejecución de la aplicación. Sin embargo, no existe un monitoreo activo con alertas ni un registro centralizado de errores: si el API deja de responder, nadie recibe una notificación automática, y los errores solo se conocen cuando un usuario los reporta. Como propuesta, se plantea implementar un monitoreo de disponibilidad que verifique que la web y la API respondan, y centralizar los errores en una sola herramienta, todo con planes gratuitos.

## Imagenes pendientes para esta seccion.

# 11. Coyotegram — Manual de Usuario

**Conecta, colabora y crece en tu comunidad universitaria**

Red social de la Universidad Tecnológica de Torreón (UTT)

- Dirección de acceso: **https://coyotegram.vercel.app/**
- Versión del manual: **diciembre de 2026**
- Capturas reales de la plataforma, tomadas en diciembre de 2026

## Contenido

1. [Requisitos y reglas de la cuenta](#11.1-requisitos-y-reglas-de-la-cuenta)
2. [Crear una cuenta (registro)](#11.2-crear-una-cuenta-registro)
3. [Configurar tu perfil por primera vez](#11.3-configurar-tu-perfil-por-primera-vez)
4. [Iniciar sesión](#11.4-iniciar-sesión)
5. [Pantalla principal (Inicio)](#11.5-pantalla-principal-inicio)
6. [Crear una publicación](#11.6-crear-una-publicación)
7. [Mi perfil](#11.7-mi-perfil)
8. [Notificaciones](#11.8-notificaciones)
9. [Mensajes](#11.9-mensajes)
10. [Cerrar sesión](#11.10-cerrar-sesión)
11. [Problemas comunes y preguntas frecuentes](#11.11-problemas-comunes-y-preguntas-frecuentes)

## 11.1. Requisitos y reglas de la cuenta

Antes de registrarte, revisa que cumples con lo siguiente:

| Requisito | Detalle |
|---|---|
| **Correo institucional** | Formato de matrícula: de 8 a 10 dígitos seguidos de **@uttcampus.edu.mx**. La plataforma también acepta correos @utt.edu.mx. |
| **Contraseña** | Mínimo 12 caracteres. La vas a escribir dos veces al registrarte y ambas deben coincidir. |
| **Nombre y apellidos** | Son obligatorios en el registro; aparecen como tu nombre en publicaciones, comentarios y mensajes. |
| **Navegador** | Cualquier navegador moderno en computadora o celular, con conexión a internet. |

## 11.2. Crear una cuenta (registro)

1. Entra a **coyotegram.vercel.app** y toca el enlace **Regístrate**, que está debajo del botón verde de inicio de sesión.
2. En la pantalla **Completa tu perfil**, escribe tu correo institucional con formato de matrícula.
3. Escribe tu **Nombre** y tus **Apellidos** en los dos campos siguientes.
4. Crea una contraseña de al menos 12 caracteres y repítela en **Confirmar contraseña**.
5. Toca el botón **Crear perfil universitario**. Mientras se procesa, el botón muestra "Registrando...".
6. Si ya tenías cuenta, usa el enlace **Inicia sesión** al final de la pantalla.

![Figura 1. Pantalla de registro: "Completa tu perfil".](docs/img/01-registro.jpg)

> **Nota sobre las capturas:** todas las imágenes de este manual son capturas reales de la plataforma en coyotegram.vercel.app. Para cuidar a la comunidad, las capturas muestran solo el flujo de la aplicación y no incluyen contenido ofensivo.

### Mensajes de error al registrarte

| Mensaje | Qué significa y cómo se resuelve |
|---|---|
| "El correo debe tener formato de matrícula (ej. 24300019@uttcampus.edu.mx)" | El correo no empieza con 8 a 10 dígitos o no es del dominio correcto. Escríbelo con tu matrícula completa. |
| "Solo se permiten correos @uttcampus.edu.mx o @utt.edu.mx" | Usaste un correo personal (Gmail, Outlook, etc.). Cambia al correo institucional. |
| "La contraseña debe tener al menos 12 caracteres" | Alarga tu contraseña hasta llegar a 12 caracteres o más. |
| "Las contraseñas no coinciden" | El campo de confirmación es distinto. Vuelve a escribir la misma contraseña en ambos campos. |
| "Error al registrar" | Algo falló al crear la cuenta, por ejemplo que el correo ya esté registrado. Prueba iniciar sesión o revisa tu conexión. |

## 11.3. Configurar tu perfil por primera vez

Al terminar el registro, la plataforma te lleva a la pantalla **Termina de configurar tu perfil** ("Hazlo tuyo"). Todo en esta pantalla es opcional: puedes completarla en ese momento o tocar **Omitir por ahora** y hacerlo después desde tu perfil.

1. **Foto de perfil:** toca **Cambiar foto** y elige una imagen JPG, PNG o GIF de máximo 5 MB.
2. **Matrícula (opcional):** escribe tu matrícula.
3. **Cuatrimestre (opcional):** elige el tuyo en la lista desplegable.
4. **Biografía (opcional):** escribe una presentación breve de hasta 500 caracteres. El contador bajo el campo te muestra cuántos llevas.
5. **Color de fondo de tu perfil (opcional):** elige uno de los colores de la paleta, el que te represente.
6. **Privacidad del perfil:** decide quién puede ver tu perfil: **Público** o **Privado**.
7. Para guardar y entrar, toca **Continuar al inicio**. Si prefieres dejarlo para después, toca **Omitir y configurar más tarde**.

Así se ve la pantalla de configuración inicial. La parte superior tiene tu foto, la matrícula, el cuatrimestre y la biografía; al bajar aparecen el color de fondo y la privacidad.

![Figura 2. Configuración inicial del perfil (parte superior).](docs/img/02-config-perfil-arriba.jpg)

![Figura 3. Configuración inicial del perfil (parte inferior).](docs/img/03-config-perfil-abajo.jpg)

## 11.4. Iniciar sesión

1. Abre la dirección de Coyotegram. Llegas a la pantalla con el título **Tu comunidad te espera**.
2. Escribe tu correo institucional en el primer campo (muestra el ejemplo tu.correo@uttcampus.edu.mx).
3. Escribe tu contraseña en el segundo campo.
4. Toca el botón **Iniciar sesión con UTT**. Mientras entra, el botón muestra "Iniciando sesión...".
5. Al entrar correctamente llegas a la pantalla principal, el Feed de la Universidad.

![Figura 4. Pantalla de inicio de sesión.](docs/img/04-login.jpg)

> **Si no puedes entrar:** cuando el correo o la contraseña no son correctos, la plataforma muestra el mensaje **"Credenciales incorrectas"**. Revisa que el correo sea el institucional con el que te registraste y que la contraseña esté bien escrita.

## 11.5. Pantalla principal (Inicio)

Al iniciar sesión entras a **Inicio**, el feed de la universidad. La pantalla se organiza así:

| Elemento | Para qué sirve |
|---|---|
| **Barra superior** | Logo "Coyotegram — Red Social UTT", buscador "Buscar personas o publicaciones...", enlaces **Inicio**, **Amigos** y **Mensajes**, campana de notificaciones y tu menú (tu nombre). |
| **Columna izquierda** | Tu tarjeta de perfil (nombre, correo, carrera, cuatrimestre y amigos) y el menú **Feed de la Universidad**, **Avisos UTT** y **Amigos y solicitudes**. |
| **Centro** | El compositor para crear publicaciones y el feed con las publicaciones de la comunidad. |
| **Columna derecha** | **AVISOS UTT** con los avisos recientes de la universidad y **MIS AMIGOS** con tus contactos. |

![Figura 5. Pantalla principal (Inicio): barra superior, tarjeta de perfil, compositor y avisos.](docs/img/05-inicio.jpg)

### Avisos UTT

La sección **Avisos UTT**, en el menú de la izquierda, reúne los avisos oficiales de la universidad. En la pantalla de Inicio también aparece un resumen de avisos recientes; con **Ver todos los avisos** pasas a la lista completa. Los avisos importantes se distinguen con la etiqueta **URGENTE** (por ejemplo, una suspensión de clases).

## 11.6. Crear una publicación

1. En la parte superior del feed está el cuadro con tu foto y el texto **"¿Qué estás pensando...? Comparte con tu comunidad..."**. Tócalo y escribe tu mensaje.
2. Si quieres adjuntar fotos o videos, toca el botón **Foto/Video** y elige los archivos.
3. Toca **Publicar**. Mientras se envía, el botón muestra "Publicando..." y tu publicación aparece al principio del feed.

![Figura 6. El compositor para crear una publicación.](docs/img/06-compositor.jpg)

### Lo que ves en cada publicación

Foto, nombre y apellidos del autor, y la hora de publicación. El contador de **aullidos** (así se llaman las reacciones en Coyotegram) y el contador de **comentarios**. Debajo de cada publicación están los botones para reaccionar con un aullido, **Comentar** y **Compartir**.

> **Límites de los adjuntos:** máximo **10 archivos** por publicación, cada uno de hasta **25 MB**, y solo se permiten imágenes o videos. Si te pasas, la plataforma te avisa con mensajes como "Máximo 10 archivos por publicación", "Cada archivo debe pesar máximo 25MB" o "Solo se permiten imágenes o videos".

### Compartir y eliminar

**Compartir:** toca el botón **Compartir** de la publicación. La publicación compartida aparece en el feed indicando que es una publicación compartida, con su contenido original. Si la publicación original ya no existe, verás el aviso "Esta publicación ya no está disponible.".

**Eliminar tu publicación:** en tu propia publicación, toca **Eliminar publicación**. La plataforma te pregunta "¿Eliminar esta publicación?" para confirmar. Confirma y la publicación desaparece del feed.

**Ver más publicaciones:** el feed carga las publicaciones de 10 en 10. Al llegar al final de la lista, toca **Cargar más** para traer las siguientes. Si todavía no hay nada publicado, el feed muestra "Aún no hay publicaciones. ¡Sé el primero en publicar!".

## 11.7. Mi perfil

Entra desde el menú **Mi perfil** o tocando tu nombre en la barra superior. Tu perfil muestra:

- Tu foto (o tus iniciales), tu nombre y apellidos, y tu correo institucional como nombre de usuario (@matrícula).
- Tu carrera (o "Sin carrera asignada") y tu cuatrimestre.
- Tu biografía y la universidad a la que perteneces.
- Los conteos de **Publicaciones** y **Amigos**.
- La lista de tus publicaciones, en la pestaña **Publicaciones**; la pestaña **Amigos** muestra a tus contactos.

Si todavía no has publicado nada, verás "Aún no publicas nada. Crear mi primera publicación".

![Figura 7. Mi perfil, con tus datos, tus conteos y tus publicaciones.](docs/img/07-perfil.jpg)

Para cambiar tu foto, matrícula, cuatrimestre, biografía, color o privacidad, toca el botón **Editar perfil**: te lleva a la misma pantalla de configuración del registro (sección 3). El botón **Amigos y solicitudes** te lleva a tus contactos y a las solicitudes pendientes.

> **Privacidad:** si configuraste tu perfil como **Privado**, solo podrán verlo las personas que tú permitas. Puedes cambiar esta opción cuando quieras desde Editar perfil.

**Perfiles de otras personas:** toca el nombre o la foto de cualquier autor en el feed para abrir su perfil. Ahí ves su información pública y sus publicaciones; si todavía no ha publicado, aparece "Este usuario aún no tiene publicaciones".

## 11.8. Notificaciones

Toca la **campana** en la barra superior. Se abre un panel con tus notificaciones. Si no tienes ninguna, el panel muestra **"No tienes notificaciones."**.

![Figura 8. Panel de notificaciones.](docs/img/08-notificaciones.jpg)

## 11.9. Mensajes

Entra a **Mensajes** desde la barra superior. La pantalla es la **Lista de Mensajes**: a un lado tus conversaciones y, al abrir una, el historial de mensajes.

![Figura 9. Lista de Mensajes: tus conversaciones y el panel para elegir un chat.](docs/img/09-mensajes.jpg)

### Conversar con alguien

1. Busca la conversación en la lista o usa el campo **Buscar conversaciones...** para filtrarla. Las pestañas **Todos**, **No leídos** y **Grupos** te ayudan a ordenarlas.
2. Toca la conversación para abrirla. Cada chat muestra el último mensaje y su hora.
3. Escribe en el campo de mensaje y envíalo. Tus mensajes y los de la otra persona se distinguen por su posición en la pantalla.

### Grupos

La pestaña **Grupos** reúne tus conversaciones en grupo. Para crear un grupo, toca el botón **+** y escribe el nombre del grupo (es obligatorio) y, si quieres, una descripción. Agrega al menos un miembro con el buscador y confirma con **Crear nuevo grupo**. El grupo aparece en tu lista de conversaciones y funciona igual que un chat.

## 11.10. Cerrar sesión

1. Toca tu nombre (o tu foto con iniciales) en la esquina superior derecha para abrir el menú de cuenta.
2. Toca **Cerrar sesión**, la última opción del menú, en rojo.
3. La plataforma te regresa a la pantalla de inicio de sesión. En computadoras compartidas, cierra siempre tu sesión.

![Figura 10. Menú de cuenta: Mi perfil, Editar perfil, Amigos y solicitudes y Cerrar sesión.](docs/img/10-menu-cuenta.jpg)

![Figura 11. Después de cerrar sesión vuelves a "Tu comunidad te espera".](docs/img/11-cerrar-sesion.jpg)

## 11.11. Problemas comunes y preguntas frecuentes

### Problemas comunes

| Problema | Solución |
|---|---|
| "Credenciales incorrectas" al entrar | Revisa que el correo sea el institucional y que la contraseña sea la correcta, con al menos 12 caracteres. |
| La pantalla se queda en "Cargando..." | Revisa tu conexión a internet y recarga la página. Si aparece "Ocurrió un error", toca Reintentar. |
| No me deja registrar un correo personal | Es normal: solo se aceptan correos @uttcampus.edu.mx con formato de matrícula y @utt.edu.mx. |
| Mi foto de perfil no se sube | Debe ser JPG, PNG o GIF y pesar máximo 5 MB. |
| No puedo adjuntar un archivo a mi publicación | Solo imágenes o videos, máximo 10 archivos y 25 MB por archivo. |
| No se crea mi grupo | El grupo necesita nombre y al menos un miembro agregado. |
| Olvidé completar mi perfil | Entra a Mi perfil y toca Editar perfil; todo se puede completar después, porque en el registro todo era opcional. |

### Preguntas frecuentes

#### ¿Quién puede usar Coyotegram?

Solo la comunidad de la Universidad Tecnológica de Torreón con correo institucional. Sin ese correo no es posible registrarse.

#### ¿Qué son los "aullidos"?

Es el nombre que Coyotegram da a las reacciones en las publicaciones, en lugar del clásico "me gusta". Cada publicación muestra cuántos aullidos lleva.

#### ¿Coyotegram funciona en el celular?

Sí. Puedes entrar desde el navegador de tu celular con la misma dirección, coyotegram.vercel.app, y usar todas las funciones de la plataforma.

> **Convivencia en la comunidad:** Coyotegram es la red social de nuestra universidad. Publica con respeto hacia tus compañeros y hacia la institución: el contenido ofensivo no pertenece a esta comunidad. Si ves una publicación que no cumple las normas, repórtala al área encargada de la plataforma.


## BLOQUE 14: Pruebas funcionales

Las pruebas funcionales tuvieron como objetivo validar que los casos de uso principales de RedSocialUTT operan de extremo a extremo, desde la interfaz web hasta la API y la base de datos. 

Cada caso se documenta con identificador único, descripción, precondiciones, datos de prueba, pasos, resultado esperado, resultado obtenido y estado, de modo que cualquier integrante del equipo pueda reproducirlo. Los casos se agrupan por módulo: autenticación, rutas seguras, publicaciones, amistades, mensajería, perfil y avisos.

Autenticación y registro
El proceso de registro exige un correo institucional con formato de matrícula de ocho a diez dígitos bajo el dominio uttcampus.edu.mx, una contraseña de al menos doce caracteres y la confirmación de la misma. El formulario rechaza correos con dominio distinto, matrículas con formato inválido, campos obligatorios vacíos y contraseñas que no coinciden, mostrando un mensaje específico en cada caso sin llegar a invocar la API (Figuras 1 y 2). El backend replica estas validaciones mediante reglas de validación declarativas, por lo que una petición directa a la API con datos inválidos también es rechazada con un código 400 (Figura 3).

Cuando los datos son válidos, el sistema crea la cuenta con la contraseña almacenada como hash, asigna el rol de estudiante, inicia sesión automáticamente y redirige al usuario a la pantalla de personalización del perfil (Figura 4). Un intento de registro con un correo ya existente no genera una segunda cuenta, garantizando la unicidad del correo institucional.

El inicio de sesión valida el formato del correo antes de enviar la petición, autentica contra la API y guarda el token de acceso junto con los datos del usuario en el almacenamiento local del navegador. Con credenciales válidas el sistema redirige a /home; con contraseña incorrecta responde con un mensaje de error y mantiene al usuario en la pantalla de acceso; con un correo no registrado muestra un mensaje que enlaza al formulario de registro; y con un correo de dominio no institucional rechaza la operación desde el cliente. Una cuenta con estado distinto de activo recibe un rechazo de autorización (Figura 5).

Rutas seguras y manejo de sesión
Las rutas privadas de la aplicación (/home, /friends, /search, /post/[postId] y /profile/[userId]) requieren una sesión válida. El acceso directo a cualquiera de ellas sin sesión redirige automáticamente a /login, y la sesión se conserva al recargar la página, de modo que el usuario continúa autenticado mientras el token sea válido (Figura 6). Al cerrar sesión se eliminan el token y los datos del usuario del almacenamiento local y se redirige a la pantalla de acceso, impidiendo la navegación hacia atrás a contenido protegido (Figura 7).

Publicaciones, comentarios y reacciones
El feed presenta las publicaciones de forma paginada, con la información del autor, la multimedia adjunta y los contadores de reacciones y comentarios. Un usuario autenticado puede crear publicaciones de texto, con imágenes o video, reaccionar y retirar su reacción, comentar y eliminar sus propios comentarios. La eliminación de una publicación está restringida al autor o a un administrador, y las publicaciones de usuarios bloqueados no se muestran en el feed (Figuras 8 y 9).

Amistades y búsqueda
El módulo de amistades permite enviar solicitudes, aceptarlas o rechazarlas, cancelar una solicitud enviada y consultar el estado de la relación con otro usuario antes de mostrar la acción correspondiente. La búsqueda permite localizar usuarios por nombre, apellidos, matrícula o correo, y también publicaciones por contenido, respetando los bloqueos entre usuarios (Figuras 10 y 11).

Mensajería y chat
El módulo de mensajería permite crear conversaciones privadas y grupos, enviar mensajes de texto y archivos, y consultar el historial paginado. La recepción de mensajes es en tiempo real mediante Socket.IO, verificada con dos sesiones simultáneas en navegadores distintos: el mensaje enviado en una sesión aparece en la otra sin recargar la página. El acceso a una conversación está restringido a sus miembros, y el envío se bloquea entre usuarios que mantienen un bloqueo activo (Figuras 12 y 13).

Perfil de usuario
La personalización del perfil permite registrar matrícula, carrera, cuatrimestre, biografía y fotografía, así como editar posteriormente estos datos. El perfil puede consultarse tanto en la vista propia como en la de otro usuario, mostrando la información académica y las publicaciones asociadas (Figura 14).

Avisos y notificaciones
Los avisos institucionales pueden ser creados únicamente por usuarios con rol de administrador o docente, mientras que el resto de la comunidad puede consultarlos en el inicio. Las notificaciones se generan ante eventos relevantes y el sistema muestra el contador de no leídas, permite marcar una notificación individual o todas como leídas, y actualiza el contador en consecuencia (Figura 15).

Conclusión de las pruebas funcionales
Los flujos principales de la aplicación operan de extremo a extremo: el usuario puede registrarse, personalizar su perfil, iniciar y cerrar sesión, publicar, interactuar con contenido, gestionar amistades, buscar usuarios y comunicarse por chat en tiempo real. Las validaciones del cliente y del servidor impiden el alta de datos inconsistentes, y las rutas privadas quedan resguardadas detrás de la autenticación.

Pruebas de Seguridad
Las pruebas de seguridad se diseñaron siguiendo las categorías del proyecto OWASP Top 10 aplicadas a los flujos reales del sistema. Se utilizaron dos enfoques complementarios: pruebas sobre la interfaz con las herramientas de desarrollo del navegador y pruebas directas contra la API con curl y Postman, de manera que los controles se verifican tanto en el cliente como en el servidor. Para cada caso se definió el resultado esperado (código HTTP y comportamiento) y se contrastó con el resultado obtenido.

Validación de autenticación
Todos los endpoints que manipulan información de la comunidad exigen un token JWT válido enviado en la cabecera Authorization. Una petición sin token recibe 401 Unauthorized; un token con formato inválido, con firma alterada o con el algoritmo declarado como none también es rechazado con 401, lo que confirma que la firma se verifica y que no es posible falsificar la identidad cambiando el payload. Los tokens expiran una hora después de su emisión.

Autorización y control de roles
La autorización por roles no confía en el contenido del token: el guard correspondiente revalida en la base de datos que la cuenta exista, esté activa y tenga el rol requerido. Por ello, un usuario con rol de estudiante no puede crear avisos institucionales, mientras que administradores y docentes sí pueden hacerlo. Una cuenta suspendida pierde el acceso aunque conserve un token vigente.

Protección de rutas
La protección se aplica en dos capas. En el frontend, las rutas privadas redirigen al inicio de sesión cuando no existe una sesión válida. En el backend, cada controlador protegido responde 401 ante peticiones sin credenciales, de modo que ocultar un elemento de la interfaz no es la única defensa: aunque un atacante conozca la URL o el endpoint, la API rechaza la operación.

Control de acceso a recursos (IDOR)
Se definieron casos para comprobar que un usuario no puede consultar ni modificar recursos pertenecientes a terceros cambiando el identificador en la petición: perfiles, publicaciones, mensajes, conversaciones y notificaciones. Cada operación se contrasta con el identificador del usuario autenticado antes de ejecutarse. Los resultados particulares de esta batería se documentan en la sección de Gestión de Defectos.

Inyección SQL
El acceso a datos se realiza exclusivamente a través de Prisma, que parametriza las consultas y no permite concatenar SQL arbitrario; el código no contiene consultas crudas. Se enviaron cadenas con comillas, operadores lógicos y comentarios SQL en los campos de correo y en la búsqueda, sin que se produjera alteración de las consultas ni acceso a datos no autorizados. Las validaciones de formato rechazan además los valores que no corresponden al tipo esperado.

Cross-Site Scripting (XSS)
La interfaz se construye con React, que escapa por defecto el contenido interpolado, y el proyecto no utiliza dangerouslySetInnerHTML ni inserción directa de HTML. Se probaron cargas con etiquetas script y manejadores de eventos en publicaciones, comentarios y biografía de perfil; el contenido se muestra como texto y no se ejecuta.

Cross-Site Request Forgery (CSRF)
La autenticación se basa en un token Bearer enviado en una cabecera, no en cookies de sesión, y el inicio de sesión no emite cookies. Adicionalmente, el CORS está restringido al origen del frontend y rechaza orígenes externos. En consecuencia, una página de terceros no puede reutilizar la sesión del usuario para ejecutar acciones en su nombre, por lo que el vector de CSRF no es explotable en esta arquitectura.

Manejo de tokens
El token se firma con un secreto de longitud suficiente, se valida en cada petición y expira en una hora. El almacenamiento del token en el cliente se realiza en el almacenamiento local, lo que implica que la defensa frente a XSS depende de las medidas descritas en el apartado anterior. La revocación de sesiones se documenta en la sección de defectos.

Configuración del servidor
Se verificó que el CORS solo autoriza el origen del frontend y no refleja orígenes arbitrarios. La carga de archivos limita el tamaño a cinco megabytes y restringe los tipos permitidos a imágenes y video, validando además el MIME declarado, y la descarga de archivos bloquea rutas con .. para impedir el recorrido de directorios. El secreto JWT se valida al arranque y la aplicación no inicia si no alcanza la longitud mínima.

Conclusión de las pruebas de seguridad
La aplicación cuenta con controles de autenticación, autorización por roles, validación de entradas y configuración de CORS que resisten los ataques más comunes sobre los flujos probados. Las debilidades identificadas se registran a continuación con su severidad y estado, y constituyen el plan de corrección del equipo.

Gestión de Defectos
Cada caso de prueba cuyo resultado no coincide con el esperado se registra como defecto con identificador, título, severidad, pasos para reproducir, resultado esperado, resultado obtenido, estado y evidencia. Se utiliza la siguiente escala de severidad: Crítica cuando compromete datos o permite acceso no autorizado; Alta cuando afecta la integridad o disponibilidad de la información; Media cuando produce un comportamiento incorrecto sin compromiso directo; y Baja cuando afecta la calidad o la experiencia sin impacto funcional. Los estados posibles son Abierto, En corrección y Cerrado.

Defectos funcionales
DEF-FUN-01 — Recuperación de contraseña no implementada (Alta, Abierto). El modelo de verificaciones de correo existe en la base de datos, pero ningún endpoint ni pantalla ofrece el flujo de recuperación. El resultado esperado es que el usuario pueda solicitar un enlace o código de restablecimiento desde la pantalla de acceso; el resultado obtenido es que la opción no existe. Falta implementar el endpoint, el envío de correo y la pantalla correspondiente.

DEF-FUN-02 — Rutas semiprotegidas sin redirección (Media, Abierto). Las pantallas de chat y de personalización de perfil no redirigen al inicio de sesión cuando no existe sesión activa; únicamente muestran un mensaje de error. El resultado esperado es la redirección automática, igual que en el resto de rutas privadas.

DEF-FUN-03 — Correo duplicado devuelve error interno (Media, Abierto). Un intento de registro con un correo ya existente responde con código 500 y el mensaje genérico "Error al crear el usuario". El resultado esperado es un código 409 con un mensaje que indique que la cuenta ya existe.

DEF-FUN-04 — Validación de dominio inconsistente (Baja, Abierto). El registro exige el formato de matrícula bajo uttcampus.edu.mx, mientras que el inicio de sesión acepta también el dominio utt.edu.mx. Debe unificarse el criterio en ambos formularios y en el backend.

Defectos de seguridad
DEF-SEG-01 — Listado de usuarios sin autenticación (Crítica, Abierto). El endpoint GET /user responde con código 200 sin requerir token y devuelve la totalidad de los usuarios, incluido el campo password_hash. El resultado esperado es 401 y la eliminación del campo sensible de cualquier respuesta. Debe aplicarse el guard de autenticación y excluir explícitamente los campos sensibles.

DEF-SEG-02 — Perfil público expone el hash de la contraseña (Crítica, Abierto). GET /profiles/:id no exige sesión y su respuesta incluye el objeto completo del usuario, con password_hash. Debe seleccionarse únicamente la información pública del perfil.

DEF-SEG-03 — Edición de perfil ajeno sin autenticación ni verificación de propiedad (Crítica, Abierto). PUT /profiles/:id acepta peticiones sin token y actualiza el perfil indicado en la URL sin comprobar que pertenezca al usuario autenticado. Debe exigir autenticación y verificar que el identificador coincida con la sesión, además de restringir los campos modificables.

DEF-SEG-04 — Creación de perfiles y carga de archivos sin autenticación (Alta, Abierto). POST /profiles y POST /storage/upload responden con errores de validación en lugar de 401, lo que indica que procesan la petición sin exigir sesión. Ambos deben incorporar el guard de autenticación, y la carga de archivos debe asociarse al usuario que la realiza.

DEF-SEG-05 — Ausencia de límite de intentos de autenticación (Alta, Abierto). Doce intentos de inicio de sesión fallidos consecutivos respondieron todos con 401, sin bloqueo ni código 429. Debe incorporarse una política de limitación de intentos por cuenta y por dirección IP.

DEF-SEG-06 — Enumeración de cuentas (Media, Abierto). El inicio de sesión distingue entre "no existe una cuenta registrada con este correo" y "la contraseña es incorrecta", lo que permite averiguar qué correos están registrados. Debe devolverse un mensaje genérico para ambos casos.

DEF-SEG-07 — El registro devuelve el hash de la contraseña (Alta, Abierto). La respuesta de POST /user incluye el registro completo del usuario, con password_hash. Debe devolverse únicamente la información pública necesaria para continuar el flujo.

DEF-SEG-08 — Token en almacenamiento local y cierre de sesión sin revocación (Media, Abierto). El token se guarda en localStorage, accesible desde JavaScript, y al cerrar sesión solo se elimina del cliente: el token sigue siendo válido hasta su expiración. Se recomienda migrar a una cookie HttpOnly con SameSite o implementar una lista de revocación.

DEF-SEG-09 — Asignación masiva en la actualización de perfil (Media, Abierto). El cuerpo de PUT /profiles/:id se envía directamente al actualizador de la base de datos, sin lista blanca de campos, lo que permitiría modificar atributos no previstos, incluido el identificador del propietario. Debe definirse un DTO con los campos permitidos.

DEF-SEG-10 — Cabeceras de seguridad ausentes (Baja, Abierto). Las respuestas no incluyen Content-Security-Policy, X-Frame-Options, X-Content-Type-Options ni Strict-Transport-Security, y se expone X-Powered-By. Debe incorporarse Helmet y deshabilitar la cabecera de tecnología.

DEF-SEG-11 — Prueba E2E desactualizada (Media, Abierto). La prueba app.e2e-spec.ts espera una ruta raíz que ya no existe en la aplicación, por lo que la suite de extremo a extremo falla y no aporta cobertura. Debe reescribirse con los flujos actuales.

Acciones pendientes
La prioridad de corrección es la siguiente: primero los defectos críticos de exposición y escritura no autorizada (DEF-SEG-01 a DEF-SEG-03), aplicando guards y listas blancas de campos; después los de severidad alta (DEF-SEG-04, DEF-SEG-05 y DEF-SEG-07), incorporando autenticación en perfiles y archivos, limitación de intentos y saneamiento de respuestas; finalmente los de severidad media y baja (DEF-SEG-06, DEF-SEG-08 a DEF-SEG-11) y los funcionales (DEF-FUN-01 a DEF-FUN-04). Cada corrección deberá reejecutar el caso de prueba asociado y actualizar su estado a "Cerrado" con la evidencia correspondiente.