// Referencias del DOM
const buscador = document.getElementById('buscador');
const lista = document.getElementById('lista');

const placeholderImagen = document.getElementById('placeholder-imagen');
const imagen = document.getElementById('imagen');
const nombre = document.getElementById('nombre');
const tipo = document.getElementById('tipo');
const hp = document.getElementById('hp');
const ataque = document.getElementById('ataque');
const defensa = document.getElementById('defensa');

let todosLosPokemon = [];

// Variables para controlar el estado de la selección
let idSeleccionado = null;
let textoSeleccionado = '';

// Obtiene la lista base de todos los Pokémon
async function inicializarLista() {
    try {
        const respuesta = await fetch('https://pokeapi.co/api/v2/pokemon?limit=2000');
        const datos = await respuesta.json();

        todosLosPokemon = datos.results.map(pokemon => {
            const urlPartes = pokemon.url.split('/');
            const id = urlPartes[urlPartes.length - 2];
            const nombreMayuscula = pokemon.name.charAt(0).toUpperCase() + pokemon.name.slice(1);
            
            return {
                id: id,
                nombre: pokemon.name,
                textoMostrar: `${id} - ${nombreMayuscula}`
            };
        });
    } catch (error) {
        console.error('Error al cargar la lista base:', error);
    }
}

// Filtrar las opciones
function actualizarSugerencias(filtro) {
    lista.innerHTML = '';
    const textoBusqueda = filtro.toLowerCase().trim();

    // Se agrega la validación contra textoMostrar convertido a minúsculas
    const filtrados = todosLosPokemon.filter(p => 
        p.nombre.includes(textoBusqueda) || 
        p.id.includes(textoBusqueda) ||
        p.textoMostrar.toLowerCase().includes(textoBusqueda) 
    );

    // Se renderizan todas las coincidencias
    filtrados.forEach(pokemon => {
        const li = document.createElement('li');
        li.textContent = pokemon.textoMostrar;
        
        // Aplica estilo visual si es el Pokémon actualmente seleccionado
        if (pokemon.id === idSeleccionado) {
            li.classList.add('seleccionado');
        }

        li.addEventListener('click', () => seleccionarPokemon(pokemon.id, pokemon.textoMostrar));
        lista.appendChild(li);
    });

    if (filtrados.length > 0) {
        lista.classList.remove('oculto');
    } else {
        lista.classList.add('oculto');
    }
}

// Desplaza la vista de la lista hacia el elemento seleccionado
function hacerScrollASeleccionado() {
    setTimeout(() => {
        const elementoActivo = lista.querySelector('.seleccionado');
        if (elementoActivo) {
            elementoActivo.scrollIntoView({ block: 'center' });
        }
    }, 10);
}

// Maneja la visualización de la lista al hacer clic o hacer foco en el buscador
function abrirDesplegable() {
    if (buscador.value === textoSeleccionado && textoSeleccionado !== '') {
        actualizarSugerencias(''); // Muestra toda la lista
        hacerScrollASeleccionado(); // Ubica el scroll en el pokemon
    } else {
        actualizarSugerencias(buscador.value);
    }
}

// Eventos del buscador
buscador.addEventListener('focus', abrirDesplegable);
buscador.addEventListener('click', abrirDesplegable);

buscador.addEventListener('input', (e) => {
    // Si el usuario comienza a borrar/escribir, se rompe el estado de "selección"
    if (e.target.value !== textoSeleccionado) {
        textoSeleccionado = '';
    }
    actualizarSugerencias(e.target.value);
});

// Ocultar sugerencias al hacer clic fuera
document.addEventListener('click', (e) => {
    if (!buscador.contains(e.target) && !lista.contains(e.target)) {
        lista.classList.add('oculto');
    }
});

// Asigna el texto al input, guarda el estado y llama a la API
function seleccionarPokemon(id, texto) {
    idSeleccionado = id;
    textoSeleccionado = texto;
    
    buscador.value = texto;
    lista.classList.add('oculto');
    obtenerDatosPokemon(id);
}

// Obtiene los detalles de un Pokémon específico
async function obtenerDatosPokemon(id) {
    try {
        const respuesta = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}`);
        const datos = await respuesta.json();

        placeholderImagen.classList.add('oculto');
        imagen.classList.remove('oculto');
        imagen.src = datos.sprites.other['official-artwork'].front_default || datos.sprites.front_default;
        
        nombre.textContent = datos.name.toUpperCase();
        tipo.textContent = datos.types.map(t => t.type.name).join(', ');

        hp.textContent = datos.stats.find(s => s.stat.name === 'hp').base_stat;
        ataque.textContent = datos.stats.find(s => s.stat.name === 'attack').base_stat;
        defensa.textContent = datos.stats.find(s => s.stat.name === 'defense').base_stat;

    } catch (error) {
        console.error('Error al obtener detalles del Pokémon:', error);
    }
}

// Ejecución inicial
inicializarLista();