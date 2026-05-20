// Service helpers to fetch table / master metadata used by AddNewMaster Select modal
const baseUrl = process.env.REACT_APP_DATA_API_URL ?? '';

export const getMasterTables = async (): Promise<any[]> => {
  try {
    const url = `${baseUrl}/api/v1/data/MasterTables/GetMasterTables`;
    const resp = await fetch(url, {
      method: 'POST',
      headers: { 'accept': 'text/plain', 'Content-Type': 'application/json' },
      body: JSON.stringify({})
    });
    const j = await resp.json();
    return Array.isArray(j?.data) ? j.data : [];
  } catch (err) {
    console.error('getMasterTables failed', err);
    return [];
  }
};

export const getTablesSchema = async (tableType = 1, includeColumns = true): Promise<any[]> => {
  try {
    const url = `${baseUrl}/api/v1/data/Data/GetTablesSchema`;
    const resp = await fetch(url, {
      method: 'POST',
      headers: { 'accept': 'text/plain', 'Content-Type': 'application/json' },
      body: JSON.stringify({ tableType, includeColumns })
    });
    const j = await resp.json();
    return Array.isArray(j?.data) ? j.data : [];
  } catch (err) {
    console.error('getTablesSchema failed', err);
    return [];
  }
};

export default { getMasterTables, getTablesSchema };
