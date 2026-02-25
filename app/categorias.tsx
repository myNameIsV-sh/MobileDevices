import React, { useState, useCallback } from 'react';
import { StyleSheet, Text, View, FlatList, TouchableOpacity, TextInput, Alert, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Stack, useFocusEffect } from 'expo-router';

export default function CategoriasScreen() {
    const [categorias, setCategorias] = useState<any[]>([]);
    const [nome, setNome] = useState('');

    useFocusEffect(
        useCallback(() => {
            const load = async () => {
                const storage = await AsyncStorage.getItem('@ecotrack_categorias');
                if (storage) setCategorias(JSON.parse(storage));
            };
            load();
        }, [])
    );

    const salvar = async () => {
        if (!nome.trim()) {
            Alert.alert('Atenção', 'Informe o nome da categoria.');
            return;
        }
        const nova = { id: Math.random().toString(), nome };
        const novasCategorias = [...categorias, nova];
        setCategorias(novasCategorias);
        await AsyncStorage.setItem('@ecotrack_categorias', JSON.stringify(novasCategorias));
        setNome('');
    };

    const excluir = async (id: string) => {
        const emUsoStorage = await AsyncStorage.getItem('@ecotrack_ocorrencias');
        if (emUsoStorage) {
            const ocorrencias = JSON.parse(emUsoStorage);
            const emUso = ocorrencias.some((o: any) => o.categoriaId === id);
            if (emUso) {
                const msg = 'Esta categoria está em uso por uma ou mais ocorrências e não pode ser eliminada.';
                Platform.OS === 'web' ? window.alert(msg) : Alert.alert('Erro', msg);
                return;
            }
        }

        const confirmar = async () => {
            const novasCategorias = categorias.filter(c => c.id !== id);
            setCategorias(novasCategorias);
            await AsyncStorage.setItem('@ecotrack_categorias', JSON.stringify(novasCategorias));
        };

        if (Platform.OS === 'web') {
            if (window.confirm('Deseja eliminar esta categoria?')) confirmar();
        } else {
            Alert.alert('Confirmar', 'Deseja eliminar esta categoria?', [
                { text: 'Cancelar', style: 'cancel' },
                { text: 'Eliminar', style: 'destructive', onPress: confirmar }
            ]);
        }
    };

    return (
        <View style={styles.container}>
            {/* O Stack.Screen assume o controlo do Header Nativo e dá-lhe o título correto */}
            <Stack.Screen options={{ title: 'Categorias' }} />

            <View style={styles.form}>
                <TextInput style={styles.input} placeholder="Nova Categoria (ex: Segurança)" value={nome} onChangeText={setNome} />
                <TouchableOpacity style={styles.saveButton} onPress={salvar}>
                    <Text style={styles.saveButtonText}>Salvar</Text>
                </TouchableOpacity>
            </View>

            <FlatList
                data={categorias}
                keyExtractor={item => item.id}
                contentContainerStyle={styles.listContainer}
                ListEmptyComponent={<Text style={styles.emptyText}>Nenhuma categoria registada.</Text>}
                renderItem={({ item }) => (
                    <View style={styles.card}>
                        <Text style={styles.cardTitulo}>{item.nome}</Text>

                        <TouchableOpacity style={styles.deleteButton} onPress={() => excluir(item.id)}>
                            <Text style={styles.deleteButtonText}>Eliminar</Text>
                        </TouchableOpacity>
                    </View>
                )}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F5F7FA' },
    form: { flexDirection: 'row', padding: 16, backgroundColor: '#FFF', borderBottomWidth: 1, borderColor: '#E0E0E0', elevation: 2 },
    input: { flex: 1, borderWidth: 1, borderColor: '#CCC', borderRadius: 8, padding: 12, marginRight: 10, fontSize: 16, backgroundColor: '#FFF' },
    saveButton: { backgroundColor: '#2E7D32', justifyContent: 'center', paddingHorizontal: 16, borderRadius: 8 },
    saveButtonText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 },
    listContainer: { padding: 16, paddingBottom: 40 },
    card: { backgroundColor: '#FFF', padding: 16, borderRadius: 8, marginBottom: 12, elevation: 3, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    cardTitulo: { fontSize: 18, fontWeight: 'bold', color: '#333', flex: 1 },
    deleteButton: { backgroundColor: '#FFEBEE', paddingVertical: 8, paddingHorizontal: 12, borderRadius: 8 },
    deleteButtonText: { color: '#D32F2F', fontSize: 14, fontWeight: 'bold' },
    emptyText: { textAlign: 'center', color: '#999', marginTop: 40, fontSize: 16 }
});