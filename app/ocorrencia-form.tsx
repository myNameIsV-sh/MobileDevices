import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, ScrollView, Alert, Platform, ActivityIndicator } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Location from 'expo-location';
import { router, useLocalSearchParams, Stack } from 'expo-router'; // Adicionado o Stack aqui

export default function OcorrenciaFormScreen() {
    const params = useLocalSearchParams();
    const idEdicao = params.id as string | undefined;

    const [titulo, setTitulo] = useState('');
    const [descricao, setDescricao] = useState('');
    const [categoriaId, setCategoriaId] = useState('');
    const [categorias, setCategorias] = useState<any[]>([]);
    const [isCarregandoLocalizacao, setIsCarregandoLocalizacao] = useState(false);

    useEffect(() => {
        carregarDados();
    }, []);

    const carregarDados = async () => {
        const catStorage = await AsyncStorage.getItem('@ecotrack_categorias');
        if (catStorage) setCategorias(JSON.parse(catStorage));

        if (idEdicao) {
            const ocStorage = await AsyncStorage.getItem('@ecotrack_ocorrencias');
            if (ocStorage) {
                const ocorrencias = JSON.parse(ocStorage);
                const ocorrencia = ocorrencias.find((o: any) => o.id === idEdicao);
                if (ocorrencia) {
                    setTitulo(ocorrencia.titulo);
                    setDescricao(ocorrencia.descricao);
                    setCategoriaId(ocorrencia.categoriaId);
                }
            }
        }
    };

    const salvar = async () => {
        if (!titulo.trim() || !descricao.trim() || !categoriaId) {
            Alert.alert('Atenção', 'Preencha todos os campos e selecione uma categoria.');
            return;
        }

        const ocStorage = await AsyncStorage.getItem('@ecotrack_ocorrencias');
        let ocorrencias = ocStorage ? JSON.parse(ocStorage) : [];
        let latitude, longitude;

        if (!idEdicao) {
            setIsCarregandoLocalizacao(true);
            try {
                let { status } = await Location.requestForegroundPermissionsAsync();
                if (status !== 'granted') throw new Error('Permissão negada');

                let location = await Location.getCurrentPositionAsync({
                    accuracy: Platform.OS === 'web' ? Location.Accuracy.Lowest : Location.Accuracy.High,
                });
                latitude = location.coords.latitude;
                longitude = location.coords.longitude;
            } catch (error) {
                if (Platform.OS === 'web') {
                    latitude = -23.5505; longitude = -46.6333;
                } else {
                    Alert.alert('Erro', 'Não foi possível buscar a localização.');
                    setIsCarregandoLocalizacao(false);
                    return;
                }
            }
            setIsCarregandoLocalizacao(false);

            const nova = { id: Math.random().toString(), titulo, descricao, categoriaId, latitude, longitude };
            ocorrencias = [nova, ...ocorrencias];
        } else {
            ocorrencias = ocorrencias.map((o: any) => o.id === idEdicao ? { ...o, titulo, descricao, categoriaId } : o);
        }

        await AsyncStorage.setItem('@ecotrack_ocorrencias', JSON.stringify(ocorrencias));
        router.back();
    };

    const excluir = async () => {
        const confirmar = async () => {
            const ocStorage = await AsyncStorage.getItem('@ecotrack_ocorrencias');
            let ocorrencias = ocStorage ? JSON.parse(ocStorage) : [];
            ocorrencias = ocorrencias.filter((o: any) => o.id !== idEdicao);
            await AsyncStorage.setItem('@ecotrack_ocorrencias', JSON.stringify(ocorrencias));
            router.back();
        };

        if (Platform.OS === 'web') {
            if (window.confirm('Deseja eliminar?')) confirmar();
        } else {
            Alert.alert('Eliminar', 'Deseja eliminar esta ocorrência?', [{ text: 'Cancelar' }, { text: 'Eliminar', style: 'destructive', onPress: confirmar }]);
        }
    };

    return (
        <ScrollView style={styles.container} contentContainerStyle={{ padding: 20 }}>
            {/* O Cabeçalho nativo recebe o título de forma dinâmica baseada na ação */}
            <Stack.Screen options={{ title: idEdicao ? 'Editar Ocorrência' : 'Nova Ocorrência' }} />

            <TextInput style={styles.input} placeholder="Título" value={titulo} onChangeText={setTitulo} />
            <TextInput style={[styles.input, styles.textArea]} placeholder="Descrição" value={descricao} onChangeText={setDescricao} multiline textAlignVertical="top" />

            <Text style={styles.label}>Categoria:</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoriaSelector}>
                {categorias.map(cat => (
                    <TouchableOpacity key={cat.id} style={[styles.catBadge, categoriaId === cat.id && styles.catBadgeActive]} onPress={() => setCategoriaId(cat.id)}>
                        <Text style={[styles.catText, categoriaId === cat.id && styles.catTextActive]}>{cat.nome}</Text>
                    </TouchableOpacity>
                ))}
            </ScrollView>

            <View style={styles.botoes}>
                <TouchableOpacity style={[styles.btn, styles.btnCancel]} onPress={() => router.back()} disabled={isCarregandoLocalizacao}>
                    <Text style={styles.btnCancelText}>Cancelar</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.btn, styles.btnSave]} onPress={salvar} disabled={isCarregandoLocalizacao}>
                    {isCarregandoLocalizacao ? <ActivityIndicator color="#FFF" /> : <Text style={styles.btnSaveText}>Salvar</Text>}
                </TouchableOpacity>
            </View>

            {idEdicao && (
                <TouchableOpacity style={styles.btnDelete} onPress={excluir}>
                    <Text style={styles.btnDeleteText}>Eliminar Ocorrência</Text>
                </TouchableOpacity>
            )}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#FFF' },
    input: { borderWidth: 1, borderColor: '#CCC', borderRadius: 8, padding: 12, marginBottom: 16, fontSize: 16 },
    textArea: { height: 120 },
    label: { fontSize: 16, fontWeight: '600', marginBottom: 8 },
    categoriaSelector: { flexDirection: 'row', marginBottom: 30, maxHeight: 40 },
    catBadge: { borderWidth: 1, borderColor: '#CCC', borderRadius: 20, paddingHorizontal: 16, paddingVertical: 8, marginRight: 8, justifyContent: 'center' },
    catBadgeActive: { backgroundColor: '#2E7D32', borderColor: '#2E7D32' },
    catText: { color: '#666' }, catTextActive: { color: '#FFF', fontWeight: 'bold' },
    botoes: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
    btn: { flex: 1, padding: 16, borderRadius: 8, alignItems: 'center' },
    btnCancel: { backgroundColor: '#F5F5F5', marginRight: 10 }, btnCancelText: { color: '#666', fontWeight: 'bold' },
    btnSave: { backgroundColor: '#2E7D32', marginLeft: 10 }, btnSaveText: { color: '#FFF', fontWeight: 'bold' },
    btnDelete: { padding: 16, borderRadius: 8, alignItems: 'center', backgroundColor: '#FFEBEE' },
    btnDeleteText: { color: '#D32F2F', fontWeight: 'bold' }
});