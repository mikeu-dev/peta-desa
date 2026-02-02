/**
 * GeoServer REST API Client
 * Handles communication with GeoServer for workspace, datastore, layer, and style management
 */

import { env } from '$env/dynamic/private';

const baseUrl = env.GEOSERVER_URL || 'http://localhost:8080/geoserver';
const auth = Buffer.from(`${env.GEOSERVER_USER || 'admin'}:${env.GEOSERVER_PASSWORD || 'mygeoserverpassword'}`).toString('base64');

const headers = {
    Authorization: `Basic ${auth}`,
    'Content-Type': 'application/json'
};

const xmlHeaders = {
    Authorization: `Basic ${auth}`,
    'Content-Type': 'application/xml'
};

export interface GeoServerWorkspace {
    name: string;
}

export interface GeoServerDatastore {
    name: string;
    connectionParameters: {
        host: string;
        port: string;
        database: string;
        user: string;
        passwd: string;
        dbtype: string;
        schema?: string;
    };
}

export interface GeoServerLayer {
    name: string;
    nativeName: string;
    title: string;
    srs: string;
    enabled: boolean;
}

// ==================== WORKSPACE ====================

export async function listWorkspaces(): Promise<string[]> {
    const res = await fetch(`${baseUrl}/rest/workspaces.json`, { headers });
    if (!res.ok) throw new Error(`Failed to list workspaces: ${res.statusText}`);
    const data = await res.json();
    if (!data.workspaces?.workspace) return [];
    return data.workspaces.workspace.map((w: { name: string }) => w.name);
}

export async function getWorkspace(name: string): Promise<GeoServerWorkspace | null> {
    const res = await fetch(`${baseUrl}/rest/workspaces/${name}.json`, { headers });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`Failed to get workspace: ${res.statusText}`);
    const data = await res.json();
    return data.workspace;
}

export async function createWorkspace(name: string): Promise<boolean> {
    const res = await fetch(`${baseUrl}/rest/workspaces`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ workspace: { name } })
    });
    if (res.status === 201) return true;
    if (res.status === 409) return false; // Already exists
    throw new Error(`Failed to create workspace: ${res.statusText}`);
}

export async function deleteWorkspace(name: string, recurse = false): Promise<boolean> {
    const res = await fetch(`${baseUrl}/rest/workspaces/${name}?recurse=${recurse}`, {
        method: 'DELETE',
        headers
    });
    if (res.status === 200) return true;
    if (res.status === 404) return false;
    throw new Error(`Failed to delete workspace: ${res.statusText}`);
}

// ==================== DATASTORE ====================

export async function listDatastores(workspace: string): Promise<string[]> {
    const res = await fetch(`${baseUrl}/rest/workspaces/${workspace}/datastores.json`, { headers });
    if (!res.ok) throw new Error(`Failed to list datastores: ${res.statusText}`);
    const data = await res.json();
    if (!data.dataStores?.dataStore) return [];
    return data.dataStores.dataStore.map((d: { name: string }) => d.name);
}

export async function createPostGISDatastore(
    workspace: string,
    storeName: string,
    config: {
        host: string;
        port: string;
        database: string;
        user: string;
        password: string;
        schema?: string;
    }
): Promise<boolean> {
    const body = {
        dataStore: {
            name: storeName,
            type: 'PostGIS',
            enabled: true,
            connectionParameters: {
                entry: [
                    { '@key': 'host', $: config.host },
                    { '@key': 'port', $: config.port },
                    { '@key': 'database', $: config.database },
                    { '@key': 'user', $: config.user },
                    { '@key': 'passwd', $: config.password },
                    { '@key': 'dbtype', $: 'postgis' },
                    { '@key': 'schema', $: config.schema || 'public' },
                    { '@key': 'Expose primary keys', $: 'true' },
                    { '@key': 'validate connections', $: 'true' }
                ]
            }
        }
    };

    const res = await fetch(`${baseUrl}/rest/workspaces/${workspace}/datastores`, {
        method: 'POST',
        headers,
        body: JSON.stringify(body)
    });

    if (res.status === 201) return true;
    if (res.status === 409) return false; // Already exists
    throw new Error(`Failed to create datastore: ${res.statusText}`);
}

export async function deleteDatastore(workspace: string, storeName: string, recurse = false): Promise<boolean> {
    const res = await fetch(`${baseUrl}/rest/workspaces/${workspace}/datastores/${storeName}?recurse=${recurse}`, {
        method: 'DELETE',
        headers
    });
    if (res.status === 200) return true;
    if (res.status === 404) return false;
    throw new Error(`Failed to delete datastore: ${res.statusText}`);
}

// ==================== FEATURE TYPE (LAYER) ====================

export async function listFeatureTypes(workspace: string, datastore: string): Promise<string[]> {
    const res = await fetch(
        `${baseUrl}/rest/workspaces/${workspace}/datastores/${datastore}/featuretypes.json`,
        { headers }
    );
    if (!res.ok) throw new Error(`Failed to list feature types: ${res.statusText}`);
    const data = await res.json();
    if (!data.featureTypes?.featureType) return [];
    return data.featureTypes.featureType.map((f: { name: string }) => f.name);
}

export async function publishFeatureType(
    workspace: string,
    datastore: string,
    tableName: string,
    options?: {
        title?: string;
        srs?: string;
        enabled?: boolean;
    }
): Promise<boolean> {
    const body = {
        featureType: {
            name: tableName,
            nativeName: tableName,
            title: options?.title || tableName,
            srs: options?.srs || 'EPSG:4326',
            enabled: options?.enabled !== false
        }
    };

    const res = await fetch(
        `${baseUrl}/rest/workspaces/${workspace}/datastores/${datastore}/featuretypes`,
        {
            method: 'POST',
            headers,
            body: JSON.stringify(body)
        }
    );

    if (res.status === 201) return true;
    if (res.status === 409) return false; // Already exists
    throw new Error(`Failed to publish feature type: ${res.statusText}`);
}

export async function unpublishFeatureType(
    workspace: string,
    datastore: string,
    featureTypeName: string,
    recurse = true
): Promise<boolean> {
    const res = await fetch(
        `${baseUrl}/rest/workspaces/${workspace}/datastores/${datastore}/featuretypes/${featureTypeName}?recurse=${recurse}`,
        {
            method: 'DELETE',
            headers
        }
    );
    if (res.status === 200) return true;
    if (res.status === 404) return false;
    throw new Error(`Failed to unpublish feature type: ${res.statusText}`);
}

// ==================== LAYER ====================

export async function getLayer(layerName: string): Promise<unknown | null> {
    const res = await fetch(`${baseUrl}/rest/layers/${layerName}.json`, { headers });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`Failed to get layer: ${res.statusText}`);
    return res.json();
}

export async function setLayerStyle(layerName: string, styleName: string): Promise<boolean> {
    const body = {
        layer: {
            defaultStyle: {
                name: styleName
            }
        }
    };

    const res = await fetch(`${baseUrl}/rest/layers/${layerName}`, {
        method: 'PUT',
        headers,
        body: JSON.stringify(body)
    });

    return res.ok;
}

// ==================== STYLE ====================

export async function listStyles(workspace?: string): Promise<string[]> {
    const url = workspace
        ? `${baseUrl}/rest/workspaces/${workspace}/styles.json`
        : `${baseUrl}/rest/styles.json`;
    const res = await fetch(url, { headers });
    if (!res.ok) throw new Error(`Failed to list styles: ${res.statusText}`);
    const data = await res.json();
    if (!data.styles?.style) return [];
    return data.styles.style.map((s: { name: string }) => s.name);
}

export async function createStyle(
    name: string,
    sldContent: string,
    workspace?: string
): Promise<boolean> {
    // First, create the style definition
    const createUrl = workspace
        ? `${baseUrl}/rest/workspaces/${workspace}/styles`
        : `${baseUrl}/rest/styles`;

    const createRes = await fetch(createUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify({
            style: {
                name,
                filename: `${name}.sld`
            }
        })
    });

    if (createRes.status !== 201 && createRes.status !== 409) {
        throw new Error(`Failed to create style: ${createRes.statusText}`);
    }

    // Then, upload the SLD content
    const uploadUrl = workspace
        ? `${baseUrl}/rest/workspaces/${workspace}/styles/${name}`
        : `${baseUrl}/rest/styles/${name}`;

    const uploadRes = await fetch(uploadUrl, {
        method: 'PUT',
        headers: {
            ...xmlHeaders,
            'Content-Type': 'application/vnd.ogc.sld+xml'
        },
        body: sldContent
    });

    if (!uploadRes.ok) {
        throw new Error(`Failed to upload SLD: ${uploadRes.statusText}`);
    }

    return true;
}

export async function deleteStyle(name: string, workspace?: string, purge = false): Promise<boolean> {
    const url = workspace
        ? `${baseUrl}/rest/workspaces/${workspace}/styles/${name}?purge=${purge}`
        : `${baseUrl}/rest/styles/${name}?purge=${purge}`;

    const res = await fetch(url, {
        method: 'DELETE',
        headers
    });

    if (res.status === 200) return true;
    if (res.status === 404) return false;
    throw new Error(`Failed to delete style: ${res.statusText}`);
}

// ==================== WMS/WFS CAPABILITIES ====================

export function getWMSCapabilitiesUrl(workspace?: string): string {
    if (workspace) {
        return `${baseUrl}/${workspace}/wms?service=WMS&version=1.1.1&request=GetCapabilities`;
    }
    return `${baseUrl}/wms?service=WMS&version=1.1.1&request=GetCapabilities`;
}

export function getWFSCapabilitiesUrl(workspace?: string): string {
    if (workspace) {
        return `${baseUrl}/${workspace}/wfs?service=WFS&version=2.0.0&request=GetCapabilities`;
    }
    return `${baseUrl}/wfs?service=WFS&version=2.0.0&request=GetCapabilities`;
}

export function getWMSLayerUrl(workspace: string, layerName: string): string {
    return `${baseUrl}/${workspace}/wms`;
}

export function getWFSLayerUrl(workspace: string, layerName: string): string {
    return `${baseUrl}/${workspace}/wfs`;
}
