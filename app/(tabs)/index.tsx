import React, { useState } from 'react';
import {
    StyleSheet,
    Text,
    View,
    FlatList,
    TouchableOpacity,
    Modal,
    TextInput,
    SafeAreaView,
    Alert,
    ScrollView,
    Platform
} from 'react-native';

// --- TIPAGENS ---
interface Categoria {
    id: string;
    nome: string;
}

interface Ocorrencia {
    id: string;
    titulo: string;
    descricao: string;
    categoriaId: string;
}

export default function HomeScreen() {
    // --- ESTADOS GERAIS ---
    const [abaAtiva, setAbaAtiva] = useState<'ocorrencias' | 'categorias'>('ocorrencias');

    // --- ESTADOS DE DADOS (MOCKS) ---
    const [categorias, setCategorias] = useState<Categoria[]>([
        { id: '1', nome: 'Infraestrutura' },
        { id: '2', nome: 'Limpeza' },
        { id: '3', nome: 'Iluminação' },
    ]);

    const [ocorrencias, setOcorrencias] = useState<Ocorrencia[]>([
        { id: '1', titulo: 'Buraco na via', descricao: 'Cratera perigosa na rua principal', categoriaId: '1' },
        { id: '2', titulo: 'Lixo acumulado', descricao: 'Entulhos na praça central', categoriaId: '2' },
    ]);

    // --- ESTADOS DO MODAL DE OCORRÊNCIAS ---
    const [modalOcorrenciaVisible, setModalOcorrenciaVisible] = useState(false);
    const [ocorrenciaSelecionadaId, setOcorrenciaSelecionadaId] = useState<string | null>(null);
    const [tituloOcorrencia, setTituloOcorrencia] = useState('');
    const [descricaoOcorrencia, setDescricaoOcorrencia] = useState('');
    const [categoriaIdOcorrencia, setCategoriaIdOcorrencia] = useState('');

    // --- ESTADOS DO MODAL DE CATEGORIAS ---
    const [modalCategoriaVisible, setModalCategoriaVisible] = useState(false);
    const [categoriaSelecionadaId, setCategoriaSelecionadaId] = useState<string | null>(null);
    const [nomeCategoria, setNomeCategoria] = useState('');

    // ==========================================
    // LÓGICA DE OCORRÊNCIAS (CRUD)
    // ==========================================
    const abrirModalOcorrencia = (ocorrencia?: Ocorrencia) => {
        if (ocorrencia) {
            setOcorrenciaSelecionadaId(ocorrencia.id);
            setTituloOcorrencia(ocorrencia.titulo);
            setDescricaoOcorrencia(ocorrencia.descricao);
            setCategoriaIdOcorrencia(ocorrencia.categoriaId);
        } else {
            setOcorrenciaSelecionadaId(null);
            setTituloOcorrencia('');
            setDescricaoOcorrencia('');
            setCategoriaIdOcorrencia('');
        }
        setModalOcorrenciaVisible(true);
    };

    const salvarOcorrencia = () => {
        if (!tituloOcorrencia.trim() || !descricaoOcorrencia.trim() || !categoriaIdOcorrencia) {
            Alert.alert('Atenção', 'Preencha título, descrição e selecione uma categoria.');
            return;
        }

        if (ocorrenciaSelecionadaId) {
            // Update (U)
            setOcorrencias(ocorrencias.map(o =>
                o.id === ocorrenciaSelecionadaId
                    ? { ...o, titulo: tituloOcorrencia, descricao: descricaoOcorrencia, categoriaId: categoriaIdOcorrencia }
                    : o
            ));
        } else {
            // Create (C)
            const novaOcorrencia: Ocorrencia = {
                id: Math.random().toString(),
                titulo: tituloOcorrencia,
                descricao: descricaoOcorrencia,
                categoriaId: categoriaIdOcorrencia,
            };
            setOcorrencias([novaOcorrencia, ...ocorrencias]);
        }
        setModalOcorrenciaVisible(false);
    };

    const excluirOcorrencia = () => {
        const confirmarExclusao = () => {
            setOcorrencias(ocorrencias.filter(o => o.id !== ocorrenciaSelecionadaId));
            setModalOcorrenciaVisible(false);
        };

        if (Platform.OS === 'web') {
            if (window.confirm('Deseja excluir esta ocorrência?')) {
                confirmarExclusao();
            }
        } else {
            Alert.alert('Confirmar', 'Deseja excluir esta ocorrência?', [
                { text: 'Cancelar', style: 'cancel' },
                { text: 'Excluir', style: 'destructive', onPress: confirmarExclusao }
            ]);
        }
    };

    // ==========================================
    // LÓGICA DE CATEGORIAS (CRUD)
    // ==========================================
    const abrirModalCategoria = (categoria?: Categoria) => {
        if (categoria) {
            setCategoriaSelecionadaId(categoria.id);
            setNomeCategoria(categoria.nome);
        } else {
            setCategoriaSelecionadaId(null);
            setNomeCategoria('');
        }
        setModalCategoriaVisible(true);
    };

    const salvarCategoria = () => {
        if (!nomeCategoria.trim()) {
            Alert.alert('Atenção', 'Informe o nome da categoria.');
            return;
        }

        if (categoriaSelecionadaId) {
            setCategorias(categorias.map(c => c.id === categoriaSelecionadaId ? { ...c, nome: nomeCategoria } : c));
        } else {
            const novaCategoria: Categoria = { id: Math.random().toString(), nome: nomeCategoria };
            setCategorias([...categorias, novaCategoria]);
        }
        setModalCategoriaVisible(false);
    };

    const excluirCategoria = () => {
        // Regra de negócio simples: não excluir categoria se houver ocorrência usando ela
        const emUso = ocorrencias.some(o => o.categoriaId === categoriaSelecionadaId);

        if (emUso) {
            if (Platform.OS === 'web') {
                window.alert('Erro: Esta categoria está em uso por uma ou mais ocorrências e não pode ser excluída.');
            } else {
                Alert.alert('Erro', 'Esta categoria está em uso por uma ou mais ocorrências e não pode ser excluída.');
            }
            return;
        }

        const confirmarExclusao = () => {
            setCategorias(categorias.filter(c => c.id !== categoriaSelecionadaId));
            setModalCategoriaVisible(false);
        };

        if (Platform.OS === 'web') {
            if (window.confirm('Deseja excluir esta categoria?')) {
                confirmarExclusao();
            }
        } else {
            Alert.alert('Confirmar', 'Deseja excluir esta categoria?', [
                { text: 'Cancelar', style: 'cancel' },
                { text: 'Excluir', style: 'destructive', onPress: confirmarExclusao }
            ]);
        }
    };

    // ==========================================
    // RENDERIZAÇÃO
    // ==========================================
    const renderItemOcorrencia = ({ item }: { item: Ocorrencia }) => {
        const categoria = categorias.find(c => c.id === item.categoriaId);
        return (
            <TouchableOpacity style={styles.card} activeOpacity={0.7} onPress={() => abrirModalOcorrencia(item)}>
                <Text style={styles.cardTitulo}>{item.titulo}</Text>
                <Text style={styles.cardDescricao}>{item.descricao}</Text>
                <View style={styles.badgeCategoria}>
                    <Text style={styles.textoCategoria}>{categoria ? categoria.nome : 'Sem Categoria'}</Text>
                </View>
            </TouchableOpacity>
        );
    };

    const renderItemCategoria = ({ item }: { item: Categoria }) => (
        <TouchableOpacity style={styles.card} activeOpacity={0.7} onPress={() => abrirModalCategoria(item)}>
            <Text style={styles.cardTitulo}>{item.nome}</Text>
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={styles.container}>
            {/* Navegação Interna (Abas) */}
            <View style={styles.tabContainer}>
                <TouchableOpacity
                    style={[styles.tabButton, abaAtiva === 'ocorrencias' && styles.tabButtonActive]}
                    onPress={() => setAbaAtiva('ocorrencias')}
                >
                    <Text style={[styles.tabText, abaAtiva === 'ocorrencias' && styles.tabTextActive]}>Ocorrências</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.tabButton, abaAtiva === 'categorias' && styles.tabButtonActive]}
                    onPress={() => setAbaAtiva('categorias')}
                >
                    <Text style={[styles.tabText, abaAtiva === 'categorias' && styles.tabTextActive]}>Categorias</Text>
                </TouchableOpacity>
            </View>

            {/* Listagens */}
            {abaAtiva === 'ocorrencias' ? (
                <FlatList
                    data={ocorrencias}
                    keyExtractor={item => item.id}
                    renderItem={renderItemOcorrencia}
                    contentContainerStyle={styles.listContainer}
                />
            ) : (
                <FlatList
                    data={categorias}
                    keyExtractor={item => item.id}
                    renderItem={renderItemCategoria}
                    contentContainerStyle={styles.listContainer}
                />
            )}

            {/* FAB unificado: abre o modal correto dependendo da aba ativa */}
            <TouchableOpacity
                style={styles.fab}
                activeOpacity={0.8}
                onPress={() => abaAtiva === 'ocorrencias' ? abrirModalOcorrencia() : abrirModalCategoria()}
            >
                <Text style={styles.fabText}>+</Text>
            </TouchableOpacity>

            {/* ========================================== */}
            {/* MODAL DE OCORRÊNCIAS */}
            {/* ========================================== */}
            <Modal animationType="fade" transparent={true} visible={modalOcorrenciaVisible} onRequestClose={() => setModalOcorrenciaVisible(false)}>
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>{ocorrenciaSelecionadaId ? 'Editar Ocorrência' : 'Nova Ocorrência'}</Text>

                        <TextInput style={styles.input} placeholder="Título da ocorrência" value={tituloOcorrencia} onChangeText={setTituloOcorrencia} />
                        <TextInput style={[styles.input, styles.textArea]} placeholder="Descrição detalhada" value={descricaoOcorrencia} onChangeText={setDescricaoOcorrencia} multiline textAlignVertical="top" />

                        {/* Seletor de Categoria Customizado (Horizontal) */}
                        <Text style={styles.label}>Selecione a Categoria:</Text>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoriaSelector}>
                            {categorias.map(cat => (
                                <TouchableOpacity
                                    key={cat.id}
                                    style={[styles.catBadgeItem, categoriaIdOcorrencia === cat.id && styles.catBadgeItemActive]}
                                    onPress={() => setCategoriaIdOcorrencia(cat.id)}
                                >
                                    <Text style={[styles.catBadgeText, categoriaIdOcorrencia === cat.id && styles.catBadgeTextActive]}>{cat.nome}</Text>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>

                        <View style={styles.modalButtons}>
                            {ocorrenciaSelecionadaId && (
                                <TouchableOpacity style={[styles.button, styles.deleteButton]} onPress={excluirOcorrencia}>
                                    <Text style={styles.deleteButtonText}>Excluir</Text>
                                </TouchableOpacity>
                            )}
                            <View style={{ flex: 1 }} />
                            <TouchableOpacity style={[styles.button, styles.cancelButton]} onPress={() => setModalOcorrenciaVisible(false)}>
                                <Text style={styles.cancelButtonText}>Cancelar</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={[styles.button, styles.saveButton]} onPress={salvarOcorrencia}>
                                <Text style={styles.saveButtonText}>Salvar</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

            {/* ========================================== */}
            {/* MODAL DE CATEGORIAS */}
            {/* ========================================== */}
            <Modal animationType="fade" transparent={true} visible={modalCategoriaVisible} onRequestClose={() => setModalCategoriaVisible(false)}>
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>{categoriaSelecionadaId ? 'Editar Categoria' : 'Nova Categoria'}</Text>

                        <TextInput style={styles.input} placeholder="Nome da Categoria (ex: Segurança)" value={nomeCategoria} onChangeText={setNomeCategoria} />

                        <View style={styles.modalButtons}>
                            {categoriaSelecionadaId && (
                                <TouchableOpacity style={[styles.button, styles.deleteButton]} onPress={excluirCategoria}>
                                    <Text style={styles.deleteButtonText}>Excluir</Text>
                                </TouchableOpacity>
                            )}
                            <View style={{ flex: 1 }} />
                            <TouchableOpacity style={[styles.button, styles.cancelButton]} onPress={() => setModalCategoriaVisible(false)}>
                                <Text style={styles.cancelButtonText}>Cancelar</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={[styles.button, styles.saveButton]} onPress={salvarCategoria}>
                                <Text style={styles.saveButtonText}>Salvar</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F5F7FA' },
    tabContainer: { flexDirection: 'row', backgroundColor: '#FFF', paddingHorizontal: 16, paddingTop: 10, borderBottomWidth: 1, borderColor: '#E0E0E0' },
    tabButton: { flex: 1, paddingVertical: 12, alignItems: 'center', borderBottomWidth: 3, borderColor: 'transparent' },
    tabButtonActive: { borderColor: '#2E7D32' },
    tabText: { fontSize: 16, color: '#666', fontWeight: '500' },
    tabTextActive: { color: '#2E7D32', fontWeight: 'bold' },
    listContainer: { padding: 16, paddingBottom: 80 },
    card: { backgroundColor: '#FFF', padding: 16, borderRadius: 8, marginBottom: 12, elevation: 3, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4 },
    cardTitulo: { fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 4 },
    cardDescricao: { fontSize: 14, color: '#666', marginBottom: 12 },
    badgeCategoria: { backgroundColor: '#E8F5E9', alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4 },
    textoCategoria: { color: '#2E7D32', fontSize: 12, fontWeight: '600', textTransform: 'uppercase' },
    fab: { position: 'absolute', right: 20, bottom: 30, backgroundColor: '#2E7D32', width: 60, height: 60, borderRadius: 30, justifyContent: 'center', alignItems: 'center', elevation: 5, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.3, shadowRadius: 4 },
    fabText: { color: '#FFF', fontSize: 32, lineHeight: 34 },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 },
    modalContent: { backgroundColor: '#FFF', borderRadius: 12, padding: 20, elevation: 5 },
    modalTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 16, color: '#333' },
    input: { borderWidth: 1, borderColor: '#CCC', borderRadius: 8, padding: 12, marginBottom: 12, fontSize: 16 },
    textArea: { height: 100 },
    label: { fontSize: 14, color: '#333', marginBottom: 8, fontWeight: '500' },
    categoriaSelector: { flexDirection: 'row', marginBottom: 20, maxHeight: 40 },
    catBadgeItem: { borderWidth: 1, borderColor: '#CCC', borderRadius: 20, paddingHorizontal: 16, paddingVertical: 8, marginRight: 8, justifyContent: 'center' },
    catBadgeItemActive: { backgroundColor: '#2E7D32', borderColor: '#2E7D32' },
    catBadgeText: { color: '#666', fontSize: 14 },
    catBadgeTextActive: { color: '#FFF', fontWeight: 'bold' },
    modalButtons: { flexDirection: 'row', alignItems: 'center', marginTop: 10 },
    button: { paddingVertical: 10, paddingHorizontal: 16, borderRadius: 8, marginLeft: 10 },
    cancelButton: { backgroundColor: 'transparent' },
    cancelButtonText: { color: '#666', fontSize: 16, fontWeight: '600' },
    saveButton: { backgroundColor: '#2E7D32' },
    saveButtonText: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },
    deleteButton: { backgroundColor: '#FFEBEE', marginLeft: 0 },
    deleteButtonText: { color: '#D32F2F', fontSize: 16, fontWeight: 'bold' }
});