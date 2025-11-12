// dist/Cl_mInventario.js
// Modelo principal con lógica de localStorage y Cl_mArticulo
import Cl_mArticulo from "./Cl_mArticulo.js"; 
import { ahora } from "./tools/index.js"; 

// Clave para localStorage
const STORAGE_KEY = "inventarioApp"; 

// Datos iniciales fijos (Actualizados con tus valores)
const INVENTARIO_INICIAL = [
    { titulo: "Refresco", dueño: "ANGEL", cantidad: 5, fechaRegistro: new Date("2025-01-10T10:00:00") },
    { titulo: "Pan", dueño: "LUIS ", cantidad: 10, fechaRegistro: new Date("2025-07-15T12:30:00") },
    { titulo: "Huevo", dueño: "ANA ", cantidad: 22, fechaRegistro: new Date("2025-03-20T14:45:00") },
    { titulo: "Servilletas", dueño: "ANDREA ", cantidad: 13, fechaRegistro: new Date("2025-02-15T12:30:00") },
    { titulo: "Harina", dueño: "JOSE ", cantidad: 7, fechaRegistro: new Date("2024-05-15T12:30:00") },
];

export default class Cl_mInventario {
    constructor() {
        this.inventario = [];
        this.cargarInventario(); 
    }

    // --- Lógica de Carga y Guardado ---
    cargarInventario() {
        try {
            const storedData = localStorage.getItem(STORAGE_KEY);
            if (storedData) {
                const data = JSON.parse(storedData);
                this.inventario = data.map(item => new Cl_mArticulo({
                    titulo: item.titulo,
                    dueño: item.dueño,
                    cantidad: item.cantidad,
                    fechaRegistro: new Date(item.fechaRegistro),
                }));
            } else {
                this.inicializarInventario();
            }
        } catch (e) {
            console.error("Error al cargar localStorage:", e);
            this.inicializarInventario();
        }
    }

    guardarInventario() {
        try {
            const serializableData = this.inventario.map(item => item.toJSON());
            localStorage.setItem(STORAGE_KEY, JSON.stringify(serializableData));
        } catch (e) {
            console.error("Error al guardar en localStorage:", e);
        }
    }

    inicializarInventario() {
        this.inventario = INVENTARIO_INICIAL.map(item => new Cl_mArticulo(item));
        this.guardarInventario();
    }
    // --- Fin de Carga y Guardado ---


    // 1. Agregar o Incrementar Conteo
    agregarItem({ item, callback, }) {
        let error = item.error();
        if (error) {
            callback(error);
            return;
        }

        let itemExistente = this.inventario.find((i) => i.titulo === item.titulo && i.dueño === item.dueño);

        if (itemExistente) {
            itemExistente.cantidad += item.cantidad;
            callback(false);
        } else {
            item.fechaRegistro = ahora();
            this.inventario.push(item);
            callback(false);
        }
        
        this.guardarInventario(); // Guardar después de cada modificación
    }

    // 2. Listar (sin ordenar)
    listar() {
        let lista = [];
        this.inventario.forEach((item) => {
            lista.push(item.toJSON());
        });
        return lista;
    }

    // 3. Listar con Ordenamiento (SORT)
    listarOrdenado(criterio) {
        let lista = this.listar(); 
        lista.sort((a, b) => {
            switch (criterio) {
                case "titulo":
                    return a.titulo.localeCompare(b.titulo); 
                case "dueño":
                    return a.dueño.localeCompare(b.dueño); 
                case "cantidad":
                    return b.cantidad - a.cantidad; 
                case "fechaRegistro":
                    return new Date(b.fechaRegistro).getTime() - new Date(a.fechaRegistro).getTime();
                default:
                    return 0;
            }
        });
        return lista;
    }
}