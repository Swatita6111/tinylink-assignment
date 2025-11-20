import { useEffect, useState } from 'react';
import Swal from 'sweetalert2';
import { api } from '../services/api';
import LinkForm from './LinkForm';
import 'bootstrap/dist/css/bootstrap.min.css';
import axios from 'axios';

export default function Dashboard() {
    const [links, setLinks] = useState([]);
    const [serverStatus, setServerStatus] = useState('Checking...');
    const [searchTerm, setSearchTerm] = useState('');

    const fetchLinks = async () => {
        const res = await api.get('/links');
        const formatted = res.data.map(link => ({
            ...link,
            originalUrl: link.originalUrl || link.original_url,
            lastClicked: link.lastClicked || link.last_clicked
        }));
        setLinks(formatted);
    };

    const checkServer = async () => {
        try {
            const res = await axios.get('http://localhost:5000/healthz');
            if (res.data.ok) setServerStatus('Online ✅');
            else setServerStatus('Offline ❌');
        } catch (err) {
            setServerStatus('Offline ❌');
        }
    };

    const deleteLink = async (code) => {
        const result = await Swal.fire({
            title: 'Delete this link?',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Yes, delete',
            cancelButtonText: 'Cancel',
            confirmButtonColor: '#14b8a6',
            cancelButtonColor: '#6c757d',
        });

        if (result.isConfirmed) {
            try {
                await api.delete(`/links/${code}`);
                Swal.fire('Deleted!', 'The link has been deleted.', 'success');
                fetchLinks();
            } catch {
                Swal.fire('Error!', 'Failed to delete link', 'error');
            }
        }
    };

    useEffect(() => {
        fetchLinks();
        checkServer();
        // Optional: refresh server status every 30s
        const interval = setInterval(checkServer, 30000);
        return () => clearInterval(interval);
    }, []);

    const filteredLinks = links.filter(link =>
        link.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
        link.originalUrl.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="container mt-5">
            <h2 className="mb-4 text-center fw-bold" style={{ color: '#14b8a6', fontFamily: 'Arial, sans-serif' }}>
                TinyLink Dashboard
            </h2>
            <div className="d-flex justify-content-between align-items-center mb-3">
                <p className="mb-0 fw-bold">Server status: {serverStatus}</p>

                <input
                    type="text"
                    className="form-control rounded-pill shadow-sm"
                    style={{ maxWidth: '300px' }}
                    placeholder="Search by code or URL..."
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                />
            </div>

            {/* Link Form */}
            <div className="card shadow-sm mb-4 border-0 rounded-4">
                <div className="card-body">
                    <LinkForm refreshLinks={fetchLinks} tealButtonColor="#14b8a6" />
                </div>
            </div>

            {/* Links Table */}
            <div className="table-responsive">
                <table className="table table-hover align-middle text-center rounded-4 shadow-sm overflow-hidden">
                    <thead className="table-dark">
                        <tr>
                            <th style={{ padding: '15px' }}>Code</th>
                            <th style={{ padding: '15px' }}>URL</th>
                            <th style={{ padding: '15px' }}>Click</th>
                            <th style={{ padding: '15px' }}>Clicks</th>
                            <th style={{ padding: '15px' }}>Last Clicked</th>
                            <th style={{ padding: '15px' }}>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredLinks.map(link => (
                            <tr key={link.code}>
                                <td className="fw-bold text-primary" style={{ padding: '12px' }}>{link.code}</td>
                                <td className="text-truncate" style={{ maxWidth: '200px', padding: '12px' }}>
                                    {link.originalUrl}
                                </td>
                                <td style={{ padding: '12px' }}>
                                    <button
                                        className="btn px-3 py-1"
                                        style={{ backgroundColor: '#14b8a6', color: 'white', transition: '0.3s' }}
                                        onClick={async () => {
                                            try {
                                                const res = await api.get(`/links/click/${link.code}`);
                                                window.open(res.data.originalUrl, '_blank');
                                                fetchLinks();
                                            } catch {
                                                Swal.fire('Error', 'Failed to open link', 'error');
                                            }
                                        }}
                                        onMouseEnter={e => e.target.style.backgroundColor = '#0d9488'}
                                        onMouseLeave={e => e.target.style.backgroundColor = '#14b8a6'}
                                    >
                                        Click
                                    </button>
                                </td>
                                <td className="text-success fw-bold" style={{ padding: '12px' }}>{link.clicks}</td>
                                <td style={{ padding: '12px' }}>{link.lastClicked ? new Date(link.lastClicked).toLocaleString() : '-'}</td>
                                <td style={{ padding: '12px' }}>
                                    <button className="btn btn-danger px-3 py-1" onClick={() => deleteLink(link.code)}>Delete</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                {filteredLinks.length === 0 && (
                    <p className="text-center text-muted fst-italic mt-3">No links found.</p>
                )}
            </div>
        </div>
    );
}
