import { useEffect, useState } from "react";
import useGlobalReducer from "../hooks/useGlobalReducer.jsx";

export const Home = () => {
	const [username, setUsername] = useState("CarlosProf");
	const [url, setUrl] = useState("https://playground.4geeks.com/contact");
	const [contactos, setContactos] = useState([]);
	const [contact, setContact] = useState({
		name: "",
		phone: "",
		address: "",
		email: ""
	});

	const handleInput = (event) => {
		setContact({ ...contact, [event.target.id]: event.target.value });
	};

	const { store, dispatch } = useGlobalReducer();

	async function createAgendaIfNeeded() {
		await fetch(`${url}/agendas/${username}`, { method: "POST" });
	}

	async function getContacts() {
		const response = await fetch(`${url}/agendas/${username}/contacts`);

		if (!response.ok) {
			console.error("Error getContacts:", response.status);
			setContactos([]);
			return;
		}

		const data = await response.json();
		setContactos(Array.isArray(data.contacts) ? data.contacts : []);
	}

	async function createContact() {
		await fetch(`${url}/agendas/${username}/contacts`, {
			method: "POST",
			headers: {
				"Content-Type": "application/json"
			},
			body: JSON.stringify({
				name: contact.name,
				phone: contact.phone,
				email: contact.email,
				address: contact.address
			})
		});

		setContact({
			name: "",
			phone: "",
			address: "",
			email: ""
		});

		getContacts();
	}

	

	async function deleteContact(contactId) {
		const response = await fetch(
			`${url}/agendas/${username}/contacts/${contactId}`,
			{ method: "DELETE" }
		);

		if (!response.ok) {
			console.error("Error deleteContact:", response.status);
			return;
		}

		getContacts();
	}

	useEffect(() => {
		(async () => {
			await createAgendaIfNeeded();
			await getContacts();
		})();
	}, []);

	return (
		<div>
			<form>
				<input type="text" id="name" value={contact.name} onChange={handleInput} />
				<input type="text" id="email" value={contact.email} onChange={handleInput} />
				<input type="text" id="phone" value={contact.phone} onChange={handleInput} />
				<input type="text" id="address" value={contact.address} onChange={handleInput} />
			</form>

			<button type="button" className="btn btn-primary" onClick={createContact}>
				Crear contacto
			</button>

			{contactos.map((contacto) => (
				<div className="card mt-3" key={contacto.id || contacto.email}>
					<div className="card-body">
						{/* Papelera */}
						<div className="d-flex justify-content-end">
							<button
								type="button"
								className="btn btn-outline-danger btn-sm"
								onClick={() => deleteContact(contacto.id)}
								title="Eliminar contacto"
							>
								<i className="fa-solid fa-trash-can"></i>
							</button>
						</div>

						<ul className="mb-0">
							<li>Nombre: {contacto.name}</li>
							<li>Telefono: {contacto.phone}</li>
							<li>Direccion: {contacto.address}</li>
							<li>Email: {contacto.email}</li>
						</ul>
					</div>
				</div>
			))}
		</div>
	);
};
