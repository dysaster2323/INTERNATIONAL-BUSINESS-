// ===============================
// MALLA CURRICULAR INTERACTIVA
// ===============================

const STORAGE = "malla-usil";

let cursos = [];

// ----------------------------
// Cargar JSON
// ----------------------------

fetch("cursos.json")
    .then(r => r.json())
    .then(data => {

        cursos = data;

        inicializarEstados();

        cargarProgreso();

        desbloquearCursos();

        crearMalla();

        actualizarBarra();

    });

// ----------------------------
// Estados iniciales
// ----------------------------

function inicializarEstados(){

    cursos.forEach(curso=>{

        if(curso.prerrequisitos.length===0){

            curso.estado="disponible";

        }else{

            curso.estado="bloqueado";

        }

    });

}

// ----------------------------
// Crear columnas
// ----------------------------

function crearMalla() {

    const contenedor = document.getElementById("malla");

    contenedor.innerHTML = "";

    for (let i = 1; i <= 10; i++) {

        const columna = document.createElement("div");

        columna.className = "ciclo";

        columna.innerHTML = `<h2>Ciclo ${i}</h2>`;

        columna.id = "ciclo" + i;

        contenedor.appendChild(columna);

    }

    cursos.forEach(curso => {

        crearTarjeta(curso);

    });

}

// ----------------------------
// Crear curso
// ----------------------------

function crearTarjeta(curso) {

    const tarjeta = document.createElement("button");

    tarjeta.className = "curso";

    tarjeta.dataset.id = curso.id;

    actualizarTarjeta(tarjeta, curso);

    tarjeta.onclick = () => aprobarCurso(curso.id);

    document
        .getElementById("ciclo" + curso.ciclo)
        .appendChild(tarjeta);

}

// ----------------------------
// Actualizar apariencia
// ----------------------------

function actualizarTarjeta(btn, curso){

    btn.className="curso";

    btn.disabled=false;

    if(curso.estado=="aprobado"){

        btn.classList.add("aprobado");

        btn.innerHTML=`<span class="tachado">${curso.nombre}</span>`;

    }

    else if(curso.estado=="disponible"){

        btn.classList.add("disponible");

        btn.innerHTML=curso.nombre;

    }

    else{

        btn.classList.add("bloqueado");

        btn.innerHTML=curso.nombre;

        btn.disabled=true;

    }

}

// ----------------------------
// Aprobar curso
// ----------------------------

function aprobarCurso(id) {

    const curso = cursos.find(c => c.id == id);

    if (!curso) return;

    if (curso.estado != "disponible") return;

    curso.estado = "aprobado";

    desbloquearCursos();

    guardarProgreso();

    refrescarPantalla();

}

// ----------------------------
// Desbloquear
// ----------------------------

function desbloquearCursos() {

    cursos.forEach(curso => {

        if (curso.estado == "aprobado") return;

        const listo = curso.prerrequisitos.every(pre => {

            const requisito = cursos.find(c => c.id == pre);

            return requisito && requisito.estado == "aprobado";

        });

        if (listo) {

            curso.estado = "disponible";

        }

    });

}

// ----------------------------
// Refrescar
// ----------------------------

function refrescarPantalla() {

    cursos.forEach(curso => {

        const boton = document.querySelector(`[data-id="${curso.id}"]`);

        actualizarTarjeta(boton, curso);

    });

    actualizarBarra();

}

// ----------------------------
// Barra
// ----------------------------

function actualizarBarra() {

    const total = cursos.length;

    const aprobados = cursos.filter(c => c.estado == "aprobado").length;

    const porcentaje = Math.round(aprobados * 100 / total);

    document.getElementById("progreso").style.width = porcentaje + "%";

    document.getElementById("porcentaje").innerHTML = porcentaje + "% completado";

}

// ----------------------------
// Guardar
// ----------------------------

function guardarProgreso() {

    const aprobados = cursos
        .filter(c => c.estado == "aprobado")
        .map(c => c.id);

    localStorage.setItem(STORAGE, JSON.stringify(aprobados));

}

// ----------------------------
// Cargar
// ----------------------------

function cargarProgreso() {

    const datos = JSON.parse(localStorage.getItem(STORAGE));

    if (!datos) return;

    datos.forEach(id => {

        const curso = cursos.find(c => c.id == id);

        if (curso) {

            curso.estado = "aprobado";

        }

    });

}

// ----------------------------
// Reiniciar
// ----------------------------

document
    .getElementById("reiniciar")
    .addEventListener("click", () => {

        if (!confirm("¿Deseas reiniciar tu progreso?")) return;

        localStorage.removeItem(STORAGE);

        location.reload();

    });