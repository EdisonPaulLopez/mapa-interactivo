
// ==========================================
// ELEMENTOS DEL DOM
// ==========================================

const $ = id => document.getElementById(id);

const lienzo = $("lienzoPublico");

const presentacion = $("presentacionPublica");

const titulo = $("tituloPublico");

const descripcion = $("descripcionPublica");

const contenedorMapa = $("contenedorMapaPublico");

const superficie = $("superficiePublica");

const imagenMapa = $("imagenMapaPublico");

const capaPuntos = $("capaPuntosPublica");

const ventana = $("ventanaPublica");

const imagen = $("imagenPublica");

const audio = $("audioPublico");

const video = $("videoPublico");

let proyecto = null;

let puntos = [];

let escala = 1;


// ==========================================
// CONFIGURACION POR DEFECTO
// ==========================================

const configuracionDefault = {

    colorLienzo: "#e9dbc3",

    colorPresentacion: "#d9ebc7",

    colorTitulo: "#c44c1b",

    colorDescripcion: "#485b3d",

    tamanoTitulo: 29,

    tamanoDescripcion: 17

};


// ==========================================
// VALIDAR RUTAS RELATIVAS
// ==========================================

function rutaRecurso(ruta, carpeta) {

    if (typeof ruta !== "string") {

        return null;

    }

    const patron =

        /^recursos\/(mapas|imagenes|audios|videos)\/[a-zA-Z0-9_.-]+$/;

    if (

        !patron.test(ruta)

        || ruta.includes("..")

    ) {

        return null;

    }

    if (

        carpeta

        && !ruta.startsWith(

            `recursos/${carpeta}/`

        )

    ) {

        return null;

    }

    return new URL(

        ruta,

        document.baseURI

    ).href;

}


// ==========================================
// VALIDAR COLORES Y NUMEROS
// ==========================================

function colorValido(color, defecto) {

    return (

        typeof color === "string"

        && /^#[0-9a-fA-F]{6}$/.test(color)

    )

        ? color

        : defecto;

}


function numeroValido(
    valor,
    minimo,
    maximo,
    defecto
) {

    if (

        typeof valor !== "number"

        || !Number.isFinite(valor)

    ) {

        return defecto;

    }

    return Math.min(

        maximo,

        Math.max(minimo, valor)

    );

}


// ==========================================
// APLICAR CONFIGURACION
// ==========================================

function aplicarConfiguracion() {

    const config = {

        ...configuracionDefault,

        ...proyecto.configuracion

    };

    lienzo.style.backgroundColor = colorValido(

        config.colorLienzo,

        configuracionDefault.colorLienzo

    );

    presentacion.style.backgroundColor = colorValido(

        config.colorPresentacion,

        configuracionDefault.colorPresentacion

    );

    titulo.style.color = colorValido(

        config.colorTitulo,

        configuracionDefault.colorTitulo

    );

    descripcion.style.color = colorValido(

        config.colorDescripcion,

        configuracionDefault.colorDescripcion

    );

    const movil = window.matchMedia(

        "(max-width: 700px)"

    ).matches;

    escala = movil

        ? 1

        : lienzo.clientWidth / 1000;

    lienzo.style.setProperty(

        "--escala",

        escala

    );

    const tamanoTitulo = numeroValido(

        config.tamanoTitulo,

        18,

        60,

        29

    );

    const tamanoDescripcion = numeroValido(

        config.tamanoDescripcion,

        12,

        32,

        17

    );

    titulo.style.fontSize =

        (tamanoTitulo * escala) + "px";

    descripcion.style.fontSize =

        (tamanoDescripcion * escala) + "px";

}


// ==========================================
// AJUSTAR DIMENSIONES DEL MAPA
// ==========================================

function ajustarMapa() {

    if (

        !imagenMapa.naturalWidth

        || !imagenMapa.naturalHeight

    ) return;

    const anchoDisponible =

        contenedorMapa.clientWidth;

    const altoDisponible =

        contenedorMapa.clientHeight;

    if (

        anchoDisponible <= 0

        || altoDisponible <= 0

    ) return;

    const factor = Math.min(

        anchoDisponible / imagenMapa.naturalWidth,

        altoDisponible / imagenMapa.naturalHeight

    );

    superficie.style.width =

        (imagenMapa.naturalWidth * factor) + "px";

    superficie.style.height =

        (imagenMapa.naturalHeight * factor) + "px";

}


// ==========================================
// RENDERIZAR PUNTOS
// ==========================================

function renderizarPuntos() {

    capaPuntos.replaceChildren();

    puntos.forEach(punto => {

        const elemento = document.createElement(

            "button"

        );

        elemento.type = "button";

        elemento.className = "punto-publico";

        elemento.title =

            punto.nombre || "Punto interactivo";

        elemento.setAttribute(

            "aria-label",

            elemento.title

        );

        const x = numeroValido(

            punto.x, 0, 100, 50

        );

        const y = numeroValido(

            punto.y, 0, 100, 50

        );

        const tamano = numeroValido(

            punto.tamano, 15, 50, 25

        );

        const tamanoVisual = Math.max(

            24,

            tamano * escala

        );

        elemento.style.left = x + "%";

        elemento.style.top = y + "%";

        elemento.style.width =

            tamanoVisual + "px";

        elemento.style.height =

            tamanoVisual + "px";

        elemento.style.backgroundColor =

            colorValido(

                punto.color,

                "#333333"

            );

        elemento.addEventListener(

            "click",

            () => abrirVentana(punto)

        );

        capaPuntos.appendChild(elemento);

    });

}


// ==========================================
// LIMPIAR CONTENIDO MULTIMEDIA
// ==========================================

function limpiarMultimedia() {

    audio.pause();

    video.pause();

    imagen.removeAttribute("src");

    audio.removeAttribute("src");

    video.removeAttribute("src");

    audio.load();

    video.load();

    $("seccionImagenPublica").hidden = true;

    $("seccionAudioPublica").hidden = true;

    $("seccionVideoPublica").hidden = true;

    $("errorMultimediaPublico").hidden = true;

    $("errorMultimediaPublico").textContent = "";

}


// ==========================================
// ABRIR VENTANA INTERACTIVA
// ==========================================

function abrirVentana(punto) {

    limpiarMultimedia();

    $("tituloVentanaPublica").textContent =

        punto.nombre || "Punto interactivo";

    $("descripcionVentanaPublica").textContent =

        punto.descripcion

        || "Sin descripción disponible.";

    const rutaImagen = rutaRecurso(

        punto.imagen,

        "imagenes"

    );

    const rutaAudio = rutaRecurso(

        punto.audio,

        "audios"

    );

    const rutaVideo = rutaRecurso(

        punto.video,

        "videos"

    );

    if (rutaImagen) {

        imagen.src = rutaImagen;

        imagen.alt =

            "Imagen de " + (punto.nombre || "punto");

        $("seccionImagenPublica").hidden = false;

    }

    if (rutaAudio) {

        audio.src = rutaAudio;

        $("seccionAudioPublica").hidden = false;

    }

    if (rutaVideo) {

        video.src = rutaVideo;

        $("seccionVideoPublica").hidden = false;

    }

    if (!ventana.open) {

        ventana.showModal();

    }

}


// ==========================================
// CERRAR VENTANA
// ==========================================

function cerrarVentana() {

    if (ventana.open) {

        ventana.close();

    }

}


$("btnCerrarPublico").addEventListener(

    "click",

    cerrarVentana

);


$("btnCerrarInferiorPublico").addEventListener(

    "click",

    cerrarVentana

);


ventana.addEventListener(

    "close",

    limpiarMultimedia

);


ventana.addEventListener(

    "click",

    evento => {

        if (evento.target === ventana) {

            cerrarVentana();

        }

    }

);


// Evitar reproducciones simultaneas

audio.addEventListener(

    "play",

    () => video.pause()

);


video.addEventListener(

    "play",

    () => audio.pause()

);


// ==========================================
// ERRORES MULTIMEDIA
// ==========================================

[imagen, audio, video].forEach(elemento => {

    elemento.addEventListener(

        "error",

        () => {

            if (!elemento.hasAttribute("src")) {

                return;

            }

            $("errorMultimediaPublico").hidden = false;

            $("errorMultimediaPublico").textContent =

                "No se pudo cargar uno de los recursos.";

        }

    );

});


// ==========================================
// PANTALLA COMPLETA
// ==========================================

const btnPantalla = $("btnPantallaCompleta");

if (

    !document.fullscreenEnabled

    || !document.documentElement.requestFullscreen

) {

    btnPantalla.hidden = true;

}


btnPantalla.addEventListener(

    "click",

    async () => {

        try {

            if (!document.fullscreenElement) {

                await document.documentElement

                    .requestFullscreen();

            } else {

                await document.exitFullscreen();

            }

        } catch (error) {

            console.error(error);

        }

    }

);


document.addEventListener(

    "fullscreenchange",

    () => {

        btnPantalla.textContent =

            document.fullscreenElement

                ? "⛶ Salir de pantalla completa"

                : "⛶ Pantalla completa";

        actualizarDimensiones();

    }

);


// ==========================================
// ACTUALIZAR DIMENSIONES
// ==========================================

function actualizarDimensiones() {

    if (!proyecto || lienzo.hidden) {

        return;

    }

    aplicarConfiguracion();

    ajustarMapa();

    renderizarPuntos();

}


// ==========================================
// CARGAR IMAGEN DEL MAPA
// ==========================================

function cargarMapa(ruta) {

    return new Promise((resolve, reject) => {

        imagenMapa.onload = () => {

            resolve();

        };

        imagenMapa.onerror = () => {

            reject(

                new Error(

                    "No se pudo cargar el mapa principal."

                )

            );

        };

        imagenMapa.src = ruta;

    });

}


// ==========================================
// RECUPERAR PROYECTO
// ==========================================

async function cargarProyecto() {

    try {

        const respuesta = await fetch(

            "./datos.json",

            {

                cache: "no-store"

            }

        );

        if (!respuesta.ok) {

            throw new Error(

                "No se pudo recuperar datos.json"

            );

        }

        proyecto = await respuesta.json();

        if (

            !proyecto

            || typeof proyecto !== "object"

            || !Array.isArray(proyecto.puntos)

        ) {

            throw new Error(

                "La información del proyecto no es válida."

            );

        }

        puntos = proyecto.puntos.filter(

            punto =>

                punto

                && typeof punto === "object"

        );

        const nombre =

            proyecto.nombre || "Mapa interactivo";

        document.title = nombre;

        $("nombreProyectoPublico").textContent =

            nombre;

        titulo.textContent =

            proyecto.presentacion?.titulo

            ?? "RECORRIDO POR EL TERRITORIO";

        descripcion.textContent =

            proyecto.presentacion?.descripcion

            ?? "Selecciona los puntos del mapa.";

        const rutaMapa = rutaRecurso(

            proyecto.mapa,

            "mapas"

        );

        if (!rutaMapa) {

            throw new Error(

                "Este proyecto todavía no tiene un mapa."

            );

        }

        await cargarMapa(rutaMapa);

        $("estadoProyecto").hidden = true;

        lienzo.hidden = false;

        $("instruccionPublica").hidden = false;

        actualizarDimensiones();

    } catch (error) {

        console.error(error);

        lienzo.hidden = true;

        $("estadoProyecto").hidden = false;

        $("estadoProyecto").className =

            "estado-proyecto error";

        $("estadoProyecto").textContent =

            error.message;

    }

}


// ==========================================
// EVENTOS DE INICIO
// ==========================================

window.addEventListener(

    "resize",

    actualizarDimensiones

);


const observador = new ResizeObserver(

    () => ajustarMapa()

);

observador.observe(contenedorMapa);


cargarProyecto();
