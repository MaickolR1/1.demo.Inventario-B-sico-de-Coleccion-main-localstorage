// src/Cl_mInventario.ts
// Modelo principal con lógica de persistencia (localStorage)

import Cl_mArticulo, { Artículo } from "./Cl_mArticulo"; // Nota: se usa la importación de TS
import { ahora } from "./tools/index"; // Nota: se usa la importación de TS

// Clave para localStorage
const STORAGE_KEY = "inventarioApp";

// 1. Datos iniciales fijos (Fallback si localStorage está vacío)
const INVENTARIO_INICIAL = [
    { titulo: "Refresco", dueño: "ANGEL", cantidad: 5, fechaRegistro: new Date("2025-01-10T10:00:00") },
    { titulo: "Pan", dueño: "LUIS ", cantidad: 10, fechaRegistro: new Date("2025-07-15T12:30:00") },
    { titulo: "Huevo", dueño: "ANA ", cantidad: 22, fechaRegistro: new Date("2025-03-20T14:45:00") },
    { titulo: "Servilletas", dueño: "ANDREA ", cantidad: 13, fechaRegistro: new Date("2025-02-15T12:30:00") },
    { titulo: "Harina", dueño: "JOSE ", cantidad: 7, fechaRegistro: new Date("2024-05-15T12:30:00") },
];

export type CriterioOrdenamiento =
  | "titulo"
  | "dueño"
  | "cantidad"
  | "fechaRegistro";

export default class Cl_mInventario {
  private inventario: Cl_mArticulo[] = [];

  constructor() {
    this.cargarInventario(); // <--- CRÍTICO: Cargar inventario al iniciar
  }

  // --- Lógica de Carga y Guardado (Persistencia) ---

  private inicializarInventario(): void {
    // Mapear los datos iniciales a instancias de Cl_mArticulo
    this.inventario = INVENTARIO_INICIAL.map(item => new Cl_mArticulo(item));
    this.guardarInventario();
  }

  private cargarInventario(): void {
    try {
      const storedData = localStorage.getItem(STORAGE_KEY);
      if (storedData) {
        const data: Artículo[] = JSON.parse(storedData);
        // Reconstruir los objetos JSON como instancias de Cl_mArticulo
        this.inventario = data.map(item => new Cl_mArticulo({
          titulo: item.titulo,
          dueño: item.dueño,
          cantidad: item.cantidad,
          // Convertir string a Date
          fechaRegistro: new Date(item.fechaRegistro as Date), 
        }));
      } else {
        this.inicializarInventario();
      }
    } catch (e) {
      console.error("Error al cargar localStorage:", e);
      this.inicializarInventario();
    }
  }

  private guardarInventario(): void {
    try {
      // Guardar la versión serializada (JSON) de los objetos
      const serializableData = this.inventario.map(item => item.toJSON());
      localStorage.setItem(STORAGE_KEY, JSON.stringify(serializableData));
    } catch (e) {
      console.error("Error al guardar en localStorage:", e);
    }
  }

  // 1. Agregar o Incrementar Conteo
  agregarItem({
    item,
    callback,
  }: {
    item: Cl_mArticulo;
    callback: (error: string | false) => void;
  }): void {
    // -> validamos el ítem (Título, Dueño, Cantidad > 0)
    let error = item.error();
    if (error) {
      callback(error);
      return;
    }

    // -> Usamos FIND (Regla de Negocio: Título Y Dueño iguales)
    let itemExistente = this.inventario.find(
      (i) => i.titulo === item.titulo && i.dueño === item.dueño
    );

    if (itemExistente) {
      // -> Lógica de CONTEO: Si existe, se incrementa la cantidad
      itemExistente.cantidad += item.cantidad;
      callback(false); // Éxito
    } else {
      // -> Lógica de AGREGAR: Si NO existe
      item.fechaRegistro = ahora();
      this.inventario.push(item);
      callback(false); // Éxito
    }
    
    this.guardarInventario(); // <--- CRÍTICO: Guardar después de cada modificación
  }

  // 2. Listar (sin ordenar)
  listar(): Artículo[] {
    let lista: Artículo[] = [];
    this.inventario.forEach((item) => {
      lista.push(item.toJSON());
    });
    return lista;
  }

  // 3. Listar con Ordenamiento (SORT)
  listarOrdenado(criterio: CriterioOrdenamiento): Artículo[] {
    let lista: Artículo[] = this.listar(); // Obtenemos una copia

    lista.sort((a, b) => {
      switch (criterio) {
        case "titulo":
          return a.titulo.localeCompare(b.titulo); // A-Z

        case "dueño":
          return a.dueño.localeCompare(b.dueño); // A-Z

        case "cantidad":
          return b.cantidad - a.cantidad; // Mayor a Menor

        case "fechaRegistro":
          // Aquí necesitamos asegurarnos que los valores son de tipo Date (o convertirlos)
          return new Date(b.fechaRegistro as Date).getTime() - new Date(a.fechaRegistro as Date).getTime();

        default:
          return 0;
      }
    });

    return lista;
  }
}