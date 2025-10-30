import { Router } from "express";
import { getDb } from "./mongo";
import { ObjectId } from "mongodb";


const router = Router();

const coleccion = () => getDb().collection("practica_2");

// Crear un nuevo libro
router.post("/", async (req, res) => {
    try {
        if (!req.body) res.status(400).json({ message: "Falta el cuerpo de la solicitud." });

        const { title, author, pages } = req.body;

        if (!title || !author || !pages) {
            return res.status(400).json({ message: "Faltan campos obligatorios: title, author, pages." });
        }

        if (typeof title !== "string") res.status(400).json({ message: "El campo 'title' debe ser una cadena de texto." });
        if (typeof author !== "string") res.status(400).json({ message: "El campo 'author' debe ser una cadena de texto." });
        if (typeof pages !== "number") res.status(400).json({ message: "El campo 'pages' debe ser un número." });

        const newBook = {
            title,
            author,
            pages,
            createdAt: new Date(),
            updatedAt: new Date()
        };

        const result = await coleccion().insertOne(newBook);
        const libroCreado = await coleccion().findOne({ _id: result.insertedId });
        res.status(201).json(libroCreado);
    }catch(err) {
        res.status(500).json({ message: "Internal Server Error." });
    }
});

// Obtener todos los libros
router.get("/",  async (req, res) => {
    try {
        const books = await coleccion().find().toArray();
        res.status(200).json(books);
    }catch(err) {
        res.status(500).json({ message: "Internal Server Error." });
    }
});

// Actualizar un libro por ID
router.put("/:id", async (req, res) => {
    try {
        const id = req.params.id;
        if (id.length == 24) {
            const exists = await coleccion().findOne({ _id: new ObjectId(id) });

            if (!exists) {
                res.status(404).json({ message: "Libro no encontrado." });
            } else {
                const { title, author, pages } = req.body;
                if (!title && !author && !pages) res.status(400).json({ message: "Al menos un campo debe ser proporcionado." });

                if (title && typeof title !== "string") res.status(400).json({ message: "El campo 'title' debe ser una cadena de texto." });
                if (author && typeof author !== "string") res.status(400).json({ message: "El campo 'author' debe ser una cadena de texto." });
                if (pages && typeof pages !== "number") res.status(400).json({ message: "El campo 'pages' debe ser un número." });
                        
                const result = {
                    title: title || exists.title,
                    author: author || exists.author,
                    pages: pages || exists.pages,
                    updatedAt: new Date()
                }
                
                const updatedBook = await coleccion().updateOne(
                    { _id: new ObjectId(id) },
                    { $set: result }
                );
                const libroActualizado = await coleccion().findOne({ _id: new ObjectId(id) });
                
                res.status(200).json(libroActualizado);
            }
        } else {
            res.status(400).json({ message: "ID invalido. Debe tener 24 caracteres." });
        } 
    }catch(err) {
        res.status(500).json({ message: "Internal Server Error." });
    }
});

// Eliminar un libro por ID
router.delete("/:id", async (req, res) => {
    try {
        const id = req.params.id;
        if (id.length == 24) {
            const exists = await coleccion().findOne({ _id: new ObjectId(id) });
        
            if (!exists) {
                res.status(404).json({ message: "Libro no encontrado." });
            } else {
                const result = await coleccion().deleteOne({ _id: new ObjectId(id) });
                res.status(200).json({ message: "Libro eliminado correctamente." });
            }
        } else {
            res.status(400).json({ message: "ID invalido. Debe tener 24 caracteres." });
        }
    }catch(err) {
        res.status(500).json({ message: "Internal Server Error." });
    }
});

export default router;