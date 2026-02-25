import React, { useState, useCallback } from 'react';
import { StyleSheet, Text, View, FlatList, TouchableOpacity, SafeAreaView } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router, useFocusEffect } from 'expo-router';

interface Ocorrencia {
    id: string; titulo: string; descricao: string; categoriaId: string; latitude?: number; longitude?: number;
}
interface Categoria {
    id: string; nome: string;
}

export default function HomeScreen() {
    const [ocorrencias, setOcorrencias] = useState<Ocorrencia[]>([]);
    const [categorias, setCategorias] = useState<Categoria[]>([]);

    // useFocusEffect recarrega os dados do AsyncStorage toda vez que a tela ganha foco (quando voltamos do formulário)
    useFocusEffect(
        useCallback(() => {
            const loadData = async () => {
                const ocorrenciasStorage = await AsyncStorage.getItem('@ecotrack_ocorrencias');
                const categoriasStorage = await AsyncStorage.getItem('@ecotrack_categorias');
                if (ocorrenciasStorage) setOcorrencias(JSON.parse(ocorrenciasStorage));
                if (categoriasStorage) setCategorias(JSON.parse(categoriasStorage));
            };
            loadData();
        }, [])
    );

    const renderItem = ({ item }: { item: Ocorrencia }) => {
        const categoria = categorias.find(c => c.id === item.categoriaId);
        return (
            // Ao clicar, navegamos para o formulário passando o ID via params
            <TouchableOpacity style={styles.card} activeOpacity={0.7} onPress={() => router.push({ pathname: '/ocorrencia-form', params: { id: item.id } })}>
                <Text style={styles.cardTitulo}>{item.titulo}</Text>
                <Text style={styles.cardDescricao}>{item.descricao}</Text>
                <View style={styles.cardFooter}>
                    <View style={styles.badgeCategoria}><Text style={styles.textoCategoria}>{categoria ? categoria.nome : 'Sem Categoria'}</Text></View>
                    {item.latitude && <Text style={styles.textoCoordenadas}>📍 {item.latitude.toFixed(4)}, {item.longitude?.toFixed(4)}</Text>}
                </View>
            </TouchableOpacity>
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Ocorrências</Text>
                <TouchableOpacity onPress={() => router.push('/categorias')}>
                    <Text style={styles.linkText}>Ver Categorias</Text>
                </TouchableOpacity>
            </View>

            <FlatList
                data={ocorrencias} keyExtractor={item => item.id} renderItem={renderItem} contentContainerStyle={styles.listContainer}
                ListEmptyComponent={<Text style={styles.emptyText}>Nenhuma ocorrência registrada.</Text>}
            />

            <TouchableOpacity style={styles.fab} activeOpacity={0.8} onPress={() => router.push('/ocorrencia-form')}>
                <Text style={styles.fabText}>+</Text>
            </TouchableOpacity>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F5F7FA' },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, backgroundColor: '#FFF', borderBottomWidth: 1, borderColor: '#E0E0E0' },
    headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#333' },
    linkText: { color: '#2E7D32', fontSize: 16, fontWeight: '600' },
    listContainer: { padding: 16, paddingBottom: 80 },
    card: { backgroundColor: '#FFF', padding: 16, borderRadius: 8, marginBottom: 12, elevation: 3 },
    cardTitulo: { fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 4 },
    cardDescricao: { fontSize: 14, color: '#666', marginBottom: 12 },
    cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    badgeCategoria: { backgroundColor: '#E8F5E9', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4 },
    textoCategoria: { color: '#2E7D32', fontSize: 12, fontWeight: '600', textTransform: 'uppercase' },
    textoCoordenadas: { color: '#888', fontSize: 12, fontStyle: 'italic' },
    emptyText: { textAlign: 'center', color: '#999', marginTop: 40, fontSize: 16 },
    fab: { position: 'absolute', right: 20, bottom: 30, backgroundColor: '#2E7D32', width: 60, height: 60, borderRadius: 30, justifyContent: 'center', alignItems: 'center', elevation: 5 },
    fabText: { color: '#FFF', fontSize: 32, lineHeight: 34 },
});