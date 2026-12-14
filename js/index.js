const taskManager = new TaskManager();

console.log(taskManager.tasks);


// Elementos del Formulario

const formularioTarea = document.querySelector("#formularioTarea");
const nombreTarea = document.querySelector("#NombreTarea");
const descripcionTarea = document.querySelector("#DescripcionTarea");
const categoriaTarea = document.querySelector("#CategoriaTarea");
const estadoTarea = document.querySelector("#EstadoTarea");
const prioridadTarea = document.querySelector("#PrioridadTarea");
const fechaTarea = document.querySelector("#FechaTarea");
const alertaError = document.querySelector("#alertaError");
const horaTarea = document.querySelector("#HoraTarea");
const checklistTarea = document.querySelector("#ChecklistTarea");
const listaTareas = document.querySelector("#listaTareas");


// Fecha mínima permitida

const fechaMinima = "2026-12-01";

fechaTarea.min = fechaMinima;


// Función de Validación

function validFormFieldInput(data) {

    let valid = true;

    // Limpiar errores anteriores

    const campos = [
        nombreTarea,
        descripcionTarea,
        categoriaTarea,
        estadoTarea,
        prioridadTarea,
        fechaTarea
    ];

    campos.forEach(campo => {
        campo.classList.remove("is-invalid");
        campo.removeAttribute("aria-invalid");
    });

    // Validar campos obligatorios

    const validaciones = [
        [nombreTarea, data.nombre],
        [descripcionTarea, data.descripcion],
        [categoriaTarea, data.categoria],
        [estadoTarea, data.estado],
        [prioridadTarea, data.prioridad],
        [fechaTarea, data.fecha]
    ];

    validaciones.forEach(([campo, valor]) => {

        if (valor === "") {

            campo.classList.add("is-invalid");
            campo.setAttribute("aria-invalid", "true");

            valid = false;
        }

    });

    // Validar fecha mínima

    if (data.fecha !== "" && data.fecha < fechaMinima) {

        fechaTarea.classList.add("is-invalid");
        fechaTarea.setAttribute("aria-invalid", "true");

        valid = false;
    }

    // Validar estados permitidos

    const estadosValidos = [
        "PORHACER",
        "ENPROGRESO",
        "COMPLETADA"
    ];

    if (data.estado !== "" && !estadosValidos.includes(data.estado)) {

        estadoTarea.classList.add("is-invalid");
        estadoTarea.setAttribute("aria-invalid", "true");

        valid = false;
    }

    // Mostrar alerta

    if (!valid) {

        alertaError.textContent =
            "Por favor revisa los campos señalados en rojo.  NOTA: La fecha debe ser igual o posterior al 01/12/2026.";

        alertaError.classList.remove("d-none");

    } else {

        alertaError.classList.add("d-none");
    }

    return valid;
}


// Eliminar errores al corregir los campos

[
    nombreTarea,
    descripcionTarea,
    categoriaTarea,
    estadoTarea,
    prioridadTarea,
    fechaTarea
].forEach(campo => {

    const evento = campo.tagName === "SELECT" ? "change" : "input";

    campo.addEventListener(evento, function () {

        campo.classList.remove("is-invalid");
        campo.removeAttribute("aria-invalid");

    });

});


// Datos de ejemplo

function cargarEjemplos() {

    const ejemplos = [

        ["Revisar propuesta", "Leer documento y preparar comentarios.", "2026-12-04", "ENPROGRESO", "Trabajo", "URGENTE", "14:30"],

        ["Comprar mercado", "Comprar lo necesario para la semana.", "2026-12-06", "PORHACER", "Personal", "Baja", "", "Leche\nHuevos\nPan\nFrutas"],

        ["Planificar las tareas académicas de la semana", "Definir las tareas prioritarias.", "2026-12-07", "PORHACER", "Estudio", "Alta"],

        ["Leer un capítulo del libro de lectura actual.", "Continuar lectura y anotar las notas relevantes.", "2026-12-08", "COMPLETADA", "Estudio", "Media"],

        ["Diseñar versión móvil de Lunaria", "Adaptar Lunaria para dispositivos móviles.", "2026-12-09", "COMPLETADA", "Trabajo", "Alta"]

    ];

    for (const [
        name,
        description,
        dueDate,
        status,
        category,
        priority,
        time,
        checklist
    ] of ejemplos) {

        taskManager.addTask(
            name,
            description,
            dueDate,
            status,
            category,
            priority,
            time,
            checklist
        );
    }
}


// Cargar tareas guardadas

if (!taskManager.load()) {

    cargarEjemplos();

    taskManager.save();
}

taskManager.render();


// Registrar una tarea desde el formulario

formularioTarea.addEventListener("submit", function (event) {

    event.preventDefault();

    const datos = {

        nombre: nombreTarea.value.trim(),
        descripcion: descripcionTarea.value.trim(),
        categoria: categoriaTarea.value,
        estado: estadoTarea.value,
        prioridad: prioridadTarea.value,
        fecha: fechaTarea.value

    };

    if (!validFormFieldInput(datos)) {
        return;
    }

    taskManager.addTask(
        datos.nombre,
        datos.descripcion,
        datos.fecha,
        datos.estado,
        datos.categoria,
        datos.prioridad,
        horaTarea.value,
        checklistTarea.value.trim()
    );

    taskManager.save();
    taskManager.render();

    formularioTarea.reset();

    alertaError.classList.add("d-none");

    console.log(taskManager.tasks);
});


// Botones de las tarjetas

listaTareas.addEventListener("click", function (event) {

    const parentTask = event.target.closest("[data-task-id]");

    if (!parentTask) return;

    const taskId = Number(parentTask.dataset.taskId);

    // Marcar y desmarcar tareas

    if (event.target.classList.contains("done-button")) {

        const task = taskManager.tasks.find(
            item => item.id === taskId
        );

        if (!task) return;

        task.status = task.status === "COMPLETADA"
            ? "PORHACER"
            : "COMPLETADA";

        taskManager.save();
        taskManager.render();
    }

    // Eliminar tareas

    if (event.target.classList.contains("delete-button")) {

        taskManager.deleteTask(taskId);

        taskManager.save();
        taskManager.render();
    }

});
