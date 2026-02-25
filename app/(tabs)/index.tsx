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
    Alert
} from 'react-native';

// Definindo a tipagem para o TypeScript
interface Ocorrencia {
    id: string;
    titulo: string;
    descricao: string;
    categoriaId: string;
}

export default function HomeScreen() {
    const [ocorrencias, setOcorrencias] = useState<Ocorrencia[]>([
        { id: '1', titulo: 'Buraco na via', descricao: 'Cratera perigosa na rua principal', categoriaId: 'infraestrutura' },
        { id: '2', titulo: 'Lixo acumulado', descricao: 'Entulhos na praça central', categoriaId: 'limpeza' },
    ]);

    const [modalVisible, setModalVisible] = useState(false);
    const [titulo, setTitulo] = useState('');
    const [descricao, setDescricao] = useState('');
    const [categoriaId, setCategoriaId] = useState('');

    const salvarOcorrencia = () => {
        if (!titulo.trim() || !descricao.trim()) {
            Alert.alert('Atenção', 'Por favor, preencha pelo menos o título e a descrição.');
            return;
        }

        const novaOcorrencia: Ocorrencia = {
            id: Math.random().toString(),
            titulo,
            descricao,
            categoriaId: categoriaId || 'geral',
        };

        setOcorrencias([novaOcorrencia, ...ocorrencias]);

        setTitulo('');
        setDescricao('');
        setCategoriaId('');
        setModalVisible(false);
    };

    const renderItem = ({ item }: { item: Ocorrencia }) => (
        <View style={styles.card}>
            <Text style={styles.cardTitulo}>{item.titulo}</Text>
            <Text style={styles.cardDescricao}>{item.descricao}</Text>
            <View style={styles.badgeCategoria}>
                <Text style={styles.textoCategoria}>{item.categoriaId}</Text>
            </View>
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            <FlatList
                data={ocorrencias}
                keyExtractor={item => item.id}
                renderItem={renderItem}
                contentContainerStyle={styles.listContainer}
                showsVerticalScrollIndicator={false}
            />

            <TouchableOpacity
                style={styles.fab}
                activeOpacity={0.8}
                onPress={() => setModalVisible(true)}
            >
                <Text style={styles.fabText}>+</Text>
            </TouchableOpacity>

            <Modal
                animationType="slide"
                transparent={true}
                visible={modalVisible}
                onRequestClose={() => setModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Nova Ocorrência</Text>

                        <TextInput
                            style={styles.input}
                            placeholder="Título da ocorrência"
                            value={titulo}
                            onChangeText={setTitulo}
                        />

                        <TextInput
                            style={[styles.input, styles.textArea]}
                            placeholder="Descrição detalhada do problema"
                            value={descricao}
                            onChangeText={setDescricao}
                            multiline
                            textAlignVertical="top"
                        />

                        <TextInput
                            style={styles.input}
                            placeholder="Categoria (ex: infra, limpeza)"
                            value={categoriaId}
                            onChangeText={setCategoriaId}
                        />

                        <View style={styles.modalButtons}>
                            <TouchableOpacity style={[styles.button, styles.cancelButton]} onPress={() => setModalVisible(false)}>
                                <Text style={styles.cancelButtonText}>Cancelar</Text>
                            </TouchableOpacity>

                            <TouchableOpacity style={[styles.button, styles.saveButton]} onPress={salvarOcorrencia}>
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
    // Removi o header manual antigo, pois o Expo Router (tabs) já coloca um Header nativo por padrão no topo!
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
    modalButtons: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: 10 },
    button: { paddingVertical: 10, paddingHorizontal: 20, borderRadius: 8, marginLeft: 10 },
    cancelButton: { backgroundColor: 'transparent' },
    cancelButtonText: { color: '#666', fontSize: 16, fontWeight: '600' },
    saveButton: { backgroundColor: '#2E7D32' },
    saveButtonText: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },
});