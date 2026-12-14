
function escapeHtml(text) {
    const element = document.createElement("div");
    element.textContent = String(text ?? "");
    return element.innerHTML;
}


// Formato de Fecha

function formatDate(date) {
    return date.split("-").reverse().join("/");
}


// Formato de Hora

function formatTime(time) {
    const [hours, minutes] = time.split(":").map(Number);
    const period = hours >= 12 ? "PM" : "AM";
    const hour12 = hours % 12 || 12;

    return `${String(hour12).padStart(2, "0")}:${String(minutes).padStart(2, "0")} ${period}`;
}


// Crear tarjetas de tareas

function createTaskHtml(task) {
    const completed = task.status === "COMPLETADA";

    const statusLabels = {
        PORHACER: ["Pendiente", "lunaria-pending"],
        ENPROGRESO: ["En progreso", "lunaria-progress"],
        COMPLETADA: ["Completada", "lunaria-completed"]
    };

    const priorityColors = {
        URGENTE: "lunaria-urgent",
        Alta: "lunaria-high",
        Media: "lunaria-medium",
        Baja: "lunaria-low"
    };
    const [label, color] = statusLabels[task.status] || statusLabels.PORHACER;

    const priority = task.priority
        ? `<span class="badge ${priorityColors[task.priority] || "bg-secondary"}">${escapeHtml(task.priority)}</span>`
        : "";

    const category = task.category
        ? `<span class="badge bg-secondary">${escapeHtml(task.category)}</span>`
        : "";

    const checklist = task.checklist
        ? `<ul class="task-checklist">${task.checklist
            .split("\n")
            .filter(item => item.trim() !== "")
            .map(item => `<li>☐ ${escapeHtml(item.replace("☐", "").trim())}</li>`)
            .join("")}</ul>`
        : "";

    const time = task.time
        ? `<small class="d-block"><i class="bi bi-clock"></i> ${formatTime(task.time)}</small>`
        : "";

    return `
        <div class="col-md-4 mb-3" data-task-id="${task.id}">

            <div class="card task-card ${completed ? "border-success bg-success-subtle" : ""}">

                <div class="card-body p-0">

                    <div class="d-flex justify-content-between align-items-start gap-2">

                        <h6 class="${completed ? "text-decoration-line-through" : ""}">
                            ${escapeHtml(task.name)}
                        </h6>

                        <span class="badge ${color}">
                            ${label}
                        </span>

                    </div>

                    <p>${escapeHtml(task.description)}</p>

                    <div class="d-flex gap-2 mb-2">
                        ${priority}
                        ${category}
                    </div>

                    ${checklist}

                    <small class="d-block">
                        <i class="bi bi-calendar3"></i>
                        ${formatDate(task.dueDate)}
                    </small>

                    ${time}

                    <button
                        type="button"
                        class="done-button btn btn-sm btn-outline-success mt-2">

                        ${completed ? "Marcar como pendiente" : "Marcar como hecho"}

                    </button>

                    <button
                        type="button"
                        class="delete-button btn btn-sm btn-outline-danger mt-2">

                        Eliminar

                    </button>

                </div>

            </div>

        </div>`;
}


// Administrador de tareas

class TaskManager {

    constructor(currentId = 0) {
        this.tasks = [];
        this.currentId = currentId;
    }


    // Agregar tareas

    addTask(name, description, dueDate, status = "PORHACER", category = "", priority = "", time = "", checklist = "") {

        this.currentId++;

        const validStatuses = ["PORHACER", "ENPROGRESO", "COMPLETADA"];

        this.tasks.push({
            id: this.currentId,
            name: name,
            description: description,
            dueDate: dueDate,
            status: validStatuses.includes(status) ? status : "PORHACER", // Nota: Si el estado no es válido, queda como  pendiente.
            category: category,
            priority: priority,
            time: time,
            checklist: checklist
        });
    }


    // Mostrar tareas

    render() {

        const listaTareas = document.querySelector("#listaTareas");

        if (!listaTareas) return;

        listaTareas.innerHTML = this.tasks.map(createTaskHtml).join("");

        this.updateStats();
    }


    // Actualizar estadísticas

    updateStats() {

        const pendientes = this.tasks.filter(
            task => task.status === "PORHACER"
        ).length;

        const enProgreso = this.tasks.filter(
            task => task.status === "ENPROGRESO"
        ).length;

        const completadas = this.tasks.filter(
            task => task.status === "COMPLETADA"
        ).length;

        const totalPendientes = document.querySelector("#totalPendientes");
        const totalEnProgreso = document.querySelector("#totalEnProgreso");
        const totalCompletadas = document.querySelector("#totalCompletadas");

        if (totalPendientes) {
            totalPendientes.textContent = pendientes;
        }

        if (totalEnProgreso) {
            totalEnProgreso.textContent = enProgreso;
        }

        if (totalCompletadas) {
            totalCompletadas.textContent = completadas;
        }
    }


    // Guardar tareas

    save() {

        localStorage.setItem(
            "lunariaTasks",
            JSON.stringify(this.tasks)
        );

        localStorage.setItem(
            "lunariaCurrentId",
            String(this.currentId)
        );
    }


    // Devuelve true si había datos guardados

    load() {

        const tasks = localStorage.getItem("lunariaTasks");

        if (tasks === null) return false;

        try {

            const savedTasks = JSON.parse(tasks);

            if (!Array.isArray(savedTasks)) {
                return false;
            }

            const validTasks = savedTasks.every(task =>
                task !== null &&
                typeof task === "object" &&
                Number.isSafeInteger(task.id) &&
                task.id > 0 &&
                typeof task.name === "string" &&
                typeof task.description === "string" &&
                typeof task.dueDate === "string" &&
                ["PORHACER", "ENPROGRESO", "COMPLETADA"].includes(task.status)
            );

            if (!validTasks) {
                return false;
            }

            this.tasks = savedTasks;

            const savedId = Number(
                localStorage.getItem("lunariaCurrentId")
            );

            const maxId = this.tasks.reduce(
                (max, task) => Math.max(max, task.id),
                0
            );

            this.currentId = Number.isSafeInteger(savedId) && savedId >= 0
                ? Math.max(savedId, maxId)
                : maxId;

            return true;

        } catch (error) {

            console.error("Error al recuperar las tareas:", error);

            return false;
        }
    }


    // Eliminar tareas

    deleteTask(taskId) {
        const newTasks = [];

        for (let task of this.tasks) {
            if (task.id !== taskId) {
                newTasks.push(task);
            }
        }

        this.tasks = newTasks;
    }

}