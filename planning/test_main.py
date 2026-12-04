from fastapi.testclient import TestClient
from main import app
client=TestClient(app)
def test_mrp_shortage():
    r=client.post('/planning/mrp',json={'orders':[{'sku':'FG','quantity':5}],'bom':[{'finished_sku':'FG','component_sku':'RM','quantity_per_unit':2}],'stock':{'RM':6}})
    assert r.status_code==200 and r.json()['requirements'][0]['shortage']==4
def test_invalid_order():
    r=client.post('/planning/mrp',json={'orders':[{'sku':'FG','quantity':0}],'bom':[],'stock':{}})
    assert r.status_code==422
