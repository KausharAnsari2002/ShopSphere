
import { useState } from "react";
import "./AdminManagement.css";

const defaultSettings = {
    storeName: "ShopSphere",
    email: "",
    phone: "",
    address: "",
    currency: "INR"
};

function AdminSettings() {

    const [settings, setSettings] = useState(() => {
        try {
            const saved = localStorage.getItem("shopsphere_admin_settings");

            return saved
                ? { ...defaultSettings, ...JSON.parse(saved) }
                : defaultSettings;
        } catch {
            return defaultSettings;
        }
    });

    const [success, setSuccess] = useState("");
    const [error, setError] = useState("");

    const handleChange = (e) => {
        setSettings({
            ...settings,
            [e.target.name]: e.target.value
        });

        setSuccess("");
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        try {
            if (!settings.storeName.trim()) {
                throw new Error("Store name is required.");
            }

            localStorage.setItem(
                "shopsphere_admin_settings",
                JSON.stringify(settings)
            );

            setError("");
            setSuccess("Settings saved successfully.");

        } catch (err) {
            setError(err.message);
        }
    };

    const handleReset = () => {

        if (!window.confirm("Restore default settings?")) {
            return;
        }

        localStorage.removeItem("shopsphere_admin_settings");

        setSettings(defaultSettings);
        setSuccess("Default settings restored.");
        setError("");
    };

    return (
        <div className="admin-management">

            <div className="admin-management-header">

                <div>
                    <h1>Store Settings</h1>
                    <p>Manage your ShopSphere store information.</p>
                </div>

            </div>

            {error && (
                <div className="admin-alert admin-alert-error">
                    {error}
                </div>
            )}

            {success && (
                <div className="admin-alert admin-alert-success">
                    {success}
                </div>
            )}

            <div className="admin-settings-card">

                <form onSubmit={handleSubmit}>

                    <div className="admin-form-group">
                        <label>Store Name</label>

                        <input
                            name="storeName"
                            value={settings.storeName}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="admin-form-group">
                        <label>Store Email</label>

                        <input
                            type="email"
                            name="email"
                            value={settings.email}
                            onChange={handleChange}
                            placeholder="store@example.com"
                        />
                    </div>

                    <div className="admin-form-group">
                        <label>Store Phone</label>

                        <input
                            type="tel"
                            name="phone"
                            value={settings.phone}
                            onChange={handleChange}
                            placeholder="Enter phone number"
                        />
                    </div>

                    <div className="admin-form-group">
                        <label>Store Address</label>

                        <textarea
                            name="address"
                            value={settings.address}
                            onChange={handleChange}
                            placeholder="Enter store address"
                        />
                    </div>

                    <div className="admin-form-group">
                        <label>Currency</label>

                        <select
                            name="currency"
                            value={settings.currency}
                            onChange={handleChange}
                        >
                            <option value="INR">INR - Indian Rupee</option>
                            <option value="USD">USD - US Dollar</option>
                            <option value="EUR">EUR - Euro</option>
                            <option value="GBP">GBP - British Pound</option>
                        </select>
                    </div>

                    <div className="admin-form-actions">

                        <button
                            type="submit"
                            className="admin-primary-btn"
                        >
                            Save Settings
                        </button>

                        <button
                            type="button"
                            className="admin-secondary-btn"
                            onClick={handleReset}
                        >
                            Reset Settings
                        </button>

                    </div>

                </form>

            </div>

        </div>
    );
}

export default AdminSettings;
