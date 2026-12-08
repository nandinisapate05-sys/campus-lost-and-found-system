
const form = document.getElementById("itemForm");
const itemList = document.getElementById("itemList");
const searchInput = document.getElementById("search");
const message = document.getElementById("message");

let items = [];
let currentFilter = "All";

try {
    const savedItems = JSON.parse(
        localStorage.getItem("campusLostFoundItems") || "[]"
    );

    if (Array.isArray(savedItems)) {
        items = savedItems.filter(item =>
            item &&
            typeof item.id === "string" &&
            ["Lost", "Found"].includes(item.type) &&
            typeof item.name === "string" &&
            typeof item.description === "string" &&
            typeof item.location === "string" &&
            typeof item.date === "string" &&
            typeof item.contact === "string"
        ).map(item => ({
            ...item,
            returned: item.returned === true
        }));
    }
} catch (error) {
    items = [];
}

function saveItems() {
    try {
        localStorage.setItem(
            "campusLostFoundItems",
            JSON.stringify(items)
        );
        return true;
    } catch (error) {
        message.textContent =
            "Unable to save data. Browser storage may be full or disabled.";
        return false;
    }
}

function updateStats() {
    document.getElementById("lostCount").textContent =
        items.filter(item =>
            item.type === "Lost" && !item.returned
        ).length;

    document.getElementById("foundCount").textContent =
        items.filter(item =>
            item.type === "Found" && !item.returned
        ).length;

    document.getElementById("returnedCount").textContent =
        items.filter(item => item.returned).length;
}

function createElement(tag, className, text) {
    const element = document.createElement(tag);
    element.className = className;
    element.textContent = text;
    return element;
}

function renderItems() {
    itemList.replaceChildren();

    const query = searchInput.value.trim().toLowerCase();

    const filteredItems = items.filter(item => {
        const matchesType =
            currentFilter === "All" ||
            item.type === currentFilter;

        const searchableText = [
            item.name,
            item.description,
            item.location
        ].join(" ").toLowerCase();

        return matchesType && searchableText.includes(query);
    });

    if (filteredItems.length === 0) {
        itemList.appendChild(
            createElement(
                "p",
                "empty",
                "No items found. Try another search or report a new item."
            )
        );
    }

    filteredItems.forEach(item => {
        const card = document.createElement("article");
        card.className = "item-card";

        const badge = createElement(
            "span",
            "item-type" + (item.type === "Found" ? " found" : ""),
            item.type === "Lost" ? "LOST ITEM" : "FOUND ITEM"
        );

        const title = createElement("h3", "", item.name);

        const description = createElement(
            "p", "", "Description: " + item.description
        );

        const location = createElement(
            "p", "", "Location: " + item.location
        );

        const date = createElement(
            "p", "", "Date: " + item.date
        );

        card.append(badge, title, description, location, date);

        if (item.returned) {
            card.appendChild(
                createElement("p", "", "Status: Returned")
            );
        } else {
            card.appendChild(
                createElement("p", "", "Status: Active")
            );

            const contactButton = createElement(
                "button", "", "Show Contact Information"
            );

            contactButton.type = "button";

            contactButton.addEventListener("click", () => {
                const contactText = createElement(
                    "p", "", "Contact: " + item.contact
                );

                contactButton.replaceWith(contactText);
            });

            card.appendChild(contactButton);

            const returnedButton = createElement(
                "button", "", "Mark as Returned"
            );

            returnedButton.type = "button";

            returnedButton.addEventListener("click", () => {
                if (confirm("Has this item been returned?")) {
                    item.returned = true;

                    if (saveItems()) {
                        message.textContent =
                            "Item status updated successfully.";
                        renderItems();
                    }
                }
            });

            card.appendChild(returnedButton);
        }

        const deleteButton = createElement(
            "button", "delete-btn", "Delete Report"
        );

        deleteButton.type = "button";

        deleteButton.addEventListener("click", () => {
            if (confirm("Are you sure you want to delete this report?")) {
                const previousItems = items;
                items = items.filter(entry => entry.id !== item.id);

                if (saveItems()) {
                    message.textContent = "Report deleted successfully.";
                    renderItems();
                } else {
                    items = previousItems;
                }
            }
        });

        card.appendChild(deleteButton);
        itemList.appendChild(card);
    });

    updateStats();
}

form.addEventListener("submit", event => {
    event.preventDefault();

    const newItem = {
        id: Date.now().toString() +
            Math.random().toString(36).slice(2),
        type: document.getElementById("type").value,
        name: document.getElementById("itemName").value.trim(),
        description: document.getElementById("description").value.trim(),
        location: document.getElementById("location").value.trim(),
        date: document.getElementById("date").value,
        contact: document.getElementById("contact").value.trim(),
        returned: false
    };

    if (
        !newItem.name ||
        !newItem.description ||
        !newItem.location ||
        !newItem.date ||
        !newItem.contact
    ) {
        message.textContent = "Please complete all required fields.";
        return;
    }

    if (!["Lost", "Found"].includes(newItem.type)) {
        message.textContent = "Please select a valid report type.";
        return;
    }

    items.unshift(newItem);

    if (!saveItems()) {
        items.shift();
        return;
    }

    form.reset();
    message.textContent = "Your report has been submitted successfully!";

    currentFilter = "All";
    document.querySelectorAll(".filter-btn").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.filter === "All"
        );
    });

    searchInput.value = "";
    renderItems();

    document.getElementById("items").scrollIntoView({
        behavior: "smooth"
    });
});

searchInput.addEventListener("input", renderItems);

document.querySelectorAll(".filter-btn").forEach(button => {
    button.addEventListener("click", () => {
        currentFilter = button.dataset.filter;

        document.querySelectorAll(".filter-btn").forEach(btn => {
            btn.classList.toggle("active", btn === button);
        });

        renderItems();
    });
});

renderItems();
