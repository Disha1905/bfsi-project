def test_rag_query_structure():
    from app.services.ai.rag_engine import rag_engine
    result = rag_engine.query('What are KYC requirements?')
    assert 'answer' in result
    assert 'sources' in result
    assert 'confidence' in result
