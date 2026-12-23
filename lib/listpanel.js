import axios from 'axios'
import config from '../settings.js';

/**
 * Mengambil daftar server dari panel berdasarkan tipe (public/private)
 * @param {string} type - 'public' atau 'private'
 */
export async function fetchServerList(type) {
    const panelCfg = config.pterodactyl[type];
    
    if (!panelCfg) {
        throw new Error(`Konfigurasi panel ${type} tidak ditemukan.`);
    }

    // Membersihkan domain (hapus '/' di ujung jika ada)
    const cleanDomain = panelCfg.domain.replace(/\/$/, '');

    try {
        const res = await axios({
            method: 'get',
            url: `${cleanDomain}/api/application/servers`,
            headers: {
                'Authorization': `Bearer ${panelCfg.apikey}`,
                'Accept': 'application/json',
                'Content-Type': 'application/json'
            },
            timeout: 30000 
        });

        return {
            success: true,
            data: res.data.data, // Array server
            domain: cleanDomain
        };
    } catch (error) {
        let msg = error.message;
        if (error.code === 'ECONNABORTED') msg = "Koneksi ke Panel lemot (Timeout)";
        if (error.response?.status === 401) msg = "API Key Salah (Unauthorized)";
        if (error.response?.status === 404) msg = "URL Domain Salah (Not Found)";
        
        return {
            success: false,
            message: msg
        };
    }
}
