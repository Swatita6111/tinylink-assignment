import { useState } from 'react';
import { api } from '../services/api';
import Swal from 'sweetalert2';
import 'bootstrap/dist/css/bootstrap.min.css';

export default function LinkForm({ refreshLinks }) {
    const [url, setUrl] = useState('');
    const [code, setCode] = useState('');
    const [loading, setLoading] = useState(false);

    const handleAdd = async () => {
        if (!url) {
            Swal.fire({
                icon: 'warning',
                title: 'Enter URL',
            });
            return;
        }

        // Code validation: must be 6-8 alphanumeric characters
        const codePattern = /^[A-Za-z0-9]{6,8}$/;
        if (!code || !codePattern.test(code)) {
            Swal.fire({
                icon: 'warning',
                title: 'Invalid Code',
                text: 'Code must be 6-8 alphanumeric characters (A-Z, a-z, 0-9)',
            });
            return;
        }

        setLoading(true);
        try {
            await api.post('/links', { originalUrl: url, code });
            setUrl('');
            setCode('');
            Swal.fire({
                icon: 'success',
                title: 'Link Added',
                timer: 1200,
                showConfirmButton: false,
            });
            refreshLinks();
        } catch (err) {
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: err.response?.data?.error || 'Something went wrong',
            });
        } finally {
            setLoading(false);
        }
    };



    return (
        <div className="mb-4 d-flex gap-2 justify-content-center align-items-center">
            <input
                className="form-control rounded-pill shadow-sm"
                placeholder="Original URL *"
                value={url}
                onChange={e => setUrl(e.target.value)}
                style={{ minWidth: '300px', height: '42px' }} 
            />
            <input
                className="form-control rounded-pill shadow-sm"
                placeholder="Custom Code *"
                value={code}
                onChange={e => setCode(e.target.value)}
                style={{ minWidth: '180px', height: '42px' }} 
            />

            <button
                className="btn px-4 py-2 fw-bold text-white rounded-pill shadow"
                style={{ backgroundColor: '#14b8a6', transition: '0.3s' }}
                onMouseEnter={e => e.target.style.backgroundColor = '#0d9488'}
                onMouseLeave={e => e.target.style.backgroundColor = '#14b8a6'}
                onClick={handleAdd}
                disabled={loading}
            >
                {loading ? 'Adding...' : 'Add'}
            </button>
        </div>
    );
}
